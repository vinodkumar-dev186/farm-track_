import React, { useState, useEffect } from 'react';
import { Truck, CheckCircle2, AlertTriangle, RefreshCw, X, ArrowRight } from 'lucide-react';
import { api } from '../utils/api';

export default function TransporterDashboard({ currentUser }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Stats
  const [stats, setStats] = useState({ active: 0, delivered: 0, delayed: 0, quantity: 0 });

  // Modals state
  const [activeModal, setActiveModal] = useState(null); // 'pickup', 'delivery', or 'discrepancy'
  const [selectedBatch, setSelectedBatch] = useState(null);

  // Forms state
  const [pickupForm, setPickupForm] = useState({
    vehicleNumber: 'AP 01 AB 1234',
    from: 'Kurnool',
    to: 'Hyderabad',
    notes: 'Loaded in cold storage truck AP 01 AB 1234.'
  });
  const [deliveryForm, setDeliveryForm] = useState({
    notes: 'Delivered at Vinod Fresh Market. Temperature logs intact.'
  });
  const [discrepancyForm, setDiscrepancyForm] = useState({
    expectedQuantity: '',
    receivedQuantity: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadTransporterData();
  }, [currentUser._id]);

  const loadTransporterData = async () => {
    setLoading(true);
    setError('');
    try {
      const allBatches = await api.getBatches();
      
      // Active Shipments: status WITH_BUYER (awaiting pickup) or IN_TRANSIT (in transit)
      const activeList = allBatches.filter(b => b.currentStatus === 'WITH_BUYER' || b.currentStatus === 'IN_TRANSIT');
      
      // Delivered: status AT_RETAILER or COMPLETED
      const deliveredList = allBatches.filter(b => b.currentStatus === 'AT_RETAILER' || b.currentStatus === 'COMPLETED');
      const totalWeight = deliveredList.reduce((sum, b) => sum + b.quantity, 0);

      // Fetch Alerts for delayed shipments
      const allAlerts = await api.getAlerts();
      const delayCount = allAlerts.filter(a => a.type === 'DELAYED_SHIPMENT').length;

      setBatches(allBatches);
      setStats({
        active: activeList.length,
        delivered: deliveredList.length,
        delayed: delayCount,
        quantity: totalWeight
      });
    } catch (err) {
      setError('Failed to load transportation records.');
    } finally {
      setLoading(false);
    }
  };

  const openPickupModal = (batch) => {
    setSelectedBatch(batch);
    setActiveModal('pickup');
  };

  const openDeliveryModal = (batch) => {
    setSelectedBatch(batch);
    setActiveModal('delivery');
  };

  const openDiscrepancyModal = (batch) => {
    setSelectedBatch(batch);
    setDiscrepancyForm({
      expectedQuantity: batch.quantity.toString(),
      receivedQuantity: batch.quantity.toString(),
      description: ''
    });
    setActiveModal('discrepancy');
  };

  const handleConfirmPickup = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        actorId: currentUser._id,
        eventType: 'TRANSIT_PICKUP',
        quantityReceived: selectedBatch.quantity, // Picked up full quantity
        vehicleNumber: pickupForm.vehicleNumber,
        from: pickupForm.from,
        to: pickupForm.to,
        location: `${pickupForm.from} Aggregation Warehouse`,
        notes: pickupForm.notes
      };

      await api.confirmReceipt(selectedBatch.batchId, payload);
      setActiveModal(null);
      setSelectedBatch(null);
      await loadTransporterData();
    } catch (err) {
      alert(err.message || 'Confirm pickup failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelivery = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        actorId: currentUser._id,
        eventType: 'TRANSIT_DELIVERY',
        quantityReceived: selectedBatch.quantity, // Deliver full quantity
        location: selectedBatch.currentStatus === 'IN_TRANSIT' ? 'Kondapur, Hyderabad' : 'Hyderabad Outlet',
        notes: deliveryForm.notes
      };

      await api.confirmReceipt(selectedBatch.batchId, payload);
      setActiveModal(null);
      setSelectedBatch(null);
      await loadTransporterData();
    } catch (err) {
      alert(err.message || 'Confirm delivery failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDiscrepancySubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        actorId: currentUser._id,
        expectedQuantity: Number(discrepancyForm.expectedQuantity),
        receivedQuantity: Number(discrepancyForm.receivedQuantity),
        description: discrepancyForm.description || 'Transit discrepancy reported by driver.'
      };

      await api.reportDiscrepancy(selectedBatch.batchId, payload);
      setActiveModal(null);
      setSelectedBatch(null);
      await loadTransporterData();
    } catch (err) {
      alert(err.message || 'Discrepancy filing failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeShipments = batches.filter(b => b.currentStatus === 'WITH_BUYER' || b.currentStatus === 'IN_TRANSIT');
  const completedShipments = batches.filter(b => b.currentStatus === 'AT_RETAILER' || b.currentStatus === 'COMPLETED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b border-earth-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display flex items-center space-x-2">
            <Truck className="w-8 h-8 text-primary-600" />
            <span>Transport & Logistics Dashboard</span>
          </h1>
          <p className="text-earth-500 text-xs mt-1">
            Logged in as {currentUser.name} • Fleet: {currentUser.organization || 'Lokesh Logistics'}
          </p>
        </div>
        <button
          onClick={loadTransporterData}
          className="self-start md:self-auto flex items-center space-x-1 border border-earth-200 bg-white hover:bg-earth-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-earth-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload Assigned</span>
        </button>
      </div>

      {/* Grid of Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Assigned Logistics</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Completed Deliveries</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.delivered}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Delayed Alerts</p>
          <p className="text-2xl font-black text-red-600 mt-1">{stats.delayed}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Total Volume Transported</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.quantity.toLocaleString()} kg</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xxs font-bold p-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Main sections */}
      <div className="space-y-10">
        {/* Active Shipments */}
        <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-base font-bold text-earth-900">Active Shipments Pipeline</h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-earth-400">Loading active routes...</div>
          ) : activeShipments.length === 0 ? (
            <div className="py-12 text-center text-xs text-earth-400">No active cargo assignments in this fleet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-6 py-4">Batch ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4 text-right">Cargo Weight</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                  {activeShipments.map((batch) => (
                    <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                      <td className="px-6 py-4">{batch.product}</td>
                      <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                      <td className="px-6 py-4">
                        {batch.currentStatus === 'WITH_BUYER' ? (
                          <span className="inline-block px-2 bg-amber-50 text-amber-700 border border-amber-200 font-bold rounded text-[10px] uppercase tracking-wider py-0.5">
                            Awaiting Pickup
                          </span>
                        ) : (
                          <span className="inline-block px-2 bg-blue-50 text-blue-700 border border-blue-200 font-bold rounded text-[10px] uppercase tracking-wider py-0.5">
                            In Transit
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {batch.currentStatus === 'WITH_BUYER' ? (
                          <button
                            onClick={() => openPickupModal(batch)}
                            className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-3 py-1.5 rounded-lg transition-all text-xxs"
                          >
                            Confirm Pickup
                          </button>
                        ) : (
                          <button
                            onClick={() => openDeliveryModal(batch)}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg transition-all text-xxs"
                          >
                            Confirm Delivery
                          </button>
                        )}
                        <button
                          onClick={() => openDiscrepancyModal(batch)}
                          className="border border-red-200 bg-white hover:bg-red-50 text-red-600 font-bold px-3 py-1.5 rounded-lg transition-all text-xxs"
                        >
                          Report Issue
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Completed Deliveries */}
        <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-base font-bold text-earth-900">Historical Shipments Log</h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-earth-400">Loading historical log...</div>
          ) : completedShipments.length === 0 ? (
            <div className="py-12 text-center text-xs text-earth-400">No completed shipments recorded.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-6 py-4">Batch ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4 text-right">Quantity delivered</th>
                    <th className="px-6 py-4">Completion Date</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                  {completedShipments.map((batch) => (
                    <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                      <td className="px-6 py-4">{batch.product}</td>
                      <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                      <td className="px-6 py-4 font-normal text-earth-500">
                        {new Date(batch.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 bg-earth-100 text-earth-800 font-bold rounded text-[10px] uppercase tracking-wider">
                          {batch.currentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <a
                          href={`/trace/${batch.batchId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="border border-earth-200 bg-white hover:bg-earth-50 text-earth-700 font-bold px-3 py-1.5 rounded-lg transition-all inline-flex items-center space-x-1"
                        >
                          <span>Trace</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Pickup Modal */}
      {activeModal === 'pickup' && selectedBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-6">
              <h3 className="text-lg font-bold text-earth-900 mb-1">Confirm Cargo Pickup</h3>
              <p className="text-mono font-extrabold text-primary-600 text-xs">{selectedBatch.batchId} • {selectedBatch.product}</p>
            </div>
            <form onSubmit={handleConfirmPickup} className="space-y-4 text-xs font-semibold text-earth-700">
              <div>
                <label className="block mb-1">Vehicle License Plate Number</label>
                <input
                  type="text"
                  value={pickupForm.vehicleNumber}
                  onChange={(e) => setPickupForm(prev => ({ ...prev, vehicleNumber: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Dispatch From</label>
                  <input
                    type="text"
                    value={pickupForm.from}
                    onChange={(e) => setPickupForm(prev => ({ ...prev, from: e.target.value }))}
                    className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block mb-1">Deliver To</label>
                  <input
                    type="text"
                    value={pickupForm.to}
                    onChange={(e) => setPickupForm(prev => ({ ...prev, to: e.target.value }))}
                    className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-1">Log Pickup Notes</label>
                <textarea
                  value={pickupForm.notes}
                  onChange={(e) => setPickupForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-normal min-h-[75px]"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Confirming...' : 'Dispatch Shipment'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Delivery Modal */}
      {activeModal === 'delivery' && selectedBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-6">
              <h3 className="text-lg font-bold text-earth-900 mb-1">Confirm Cargo Delivery</h3>
              <p className="text-mono font-extrabold text-primary-600 text-xs">{selectedBatch.batchId} • {selectedBatch.product}</p>
            </div>
            <form onSubmit={handleConfirmDelivery} className="space-y-4 text-xs font-semibold text-earth-700">
              <div>
                <label className="block mb-1">Log Delivery / Temperature Notes</label>
                <textarea
                  value={deliveryForm.notes}
                  onChange={(e) => setDeliveryForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-normal min-h-[100px]"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Confirming...' : 'Complete Delivery'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Discrepancy Reporting Modal */}
      {activeModal === 'discrepancy' && selectedBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <button onClick={() => setActiveModal(null)} className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-6">
              <h3 className="text-lg font-bold text-red-900 mb-1">File Transit Discrepancy</h3>
              <p className="text-mono font-extrabold text-red-600 text-xs">{selectedBatch.batchId} • {selectedBatch.product}</p>
            </div>
            <form onSubmit={handleDiscrepancySubmit} className="space-y-4 text-xs font-semibold text-earth-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1">Expected Weight (kg)</label>
                  <input
                    type="number"
                    disabled
                    value={discrepancyForm.expectedQuantity}
                    className="w-full bg-earth-100 border border-earth-200 rounded-xl px-3.5 py-2.5 text-earth-500 font-bold cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-red-600">Actual Confirmed (kg)</label>
                  <input
                    type="number"
                    value={discrepancyForm.receivedQuantity}
                    onChange={(e) => setDiscrepancyForm(prev => ({ ...prev, receivedQuantity: e.target.value }))}
                    className="w-full bg-earth-50 border border-red-250 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block mb-1 text-red-600">Discrepancy Details</label>
                <textarea
                  value={discrepancyForm.description}
                  onChange={(e) => setDiscrepancyForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full bg-earth-50 border border-red-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-normal min-h-[100px]"
                  placeholder="Reason for weight differences, temperature alerts, transport collisions..."
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Filing Alert...' : 'Submit Alert'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
