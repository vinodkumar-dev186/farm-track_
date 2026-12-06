import React, { useState, useEffect } from 'react';
import { Store, CheckCircle2, AlertTriangle, RefreshCw, X, ArrowRight } from 'lucide-react';
import { api } from '../utils/api';

export default function RetailerDashboard({ currentUser }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Stats
  const [stats, setStats] = useState({ incoming: 0, inventory: 0, quantity: 0, completed: 0 });

  // Receipt Modal
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [confirmForm, setConfirmForm] = useState({ quantityReceived: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportingDiscrepancy, setReportingDiscrepancy] = useState(false);
  const [discrepancyForm, setDiscrepancyForm] = useState({ expectedQuantity: '', receivedQuantity: '', description: '' });

  useEffect(() => {
    loadRetailerData();
  }, [currentUser._id]);

  const loadRetailerData = async () => {
    setLoading(true);
    setError('');
    try {
      const allBatches = await api.getBatches();
      
      // Incoming: batches that are IN_TRANSIT (dispatched by transporter but not yet received by retailer)
      const incomingList = allBatches.filter(b => b.currentStatus === 'IN_TRANSIT');
      
      // Received inventory: batches that are AT_RETAILER (intake completed)
      const inventoryList = allBatches.filter(b => b.currentStatus === 'AT_RETAILER');
      const inventoryQty = inventoryList.reduce((sum, b) => sum + b.quantity, 0);

      // Completed: batches completed
      const completedList = allBatches.filter(b => b.currentStatus === 'COMPLETED');

      setBatches(allBatches);
      setStats({
        incoming: incomingList.length,
        inventory: inventoryList.length,
        quantity: inventoryQty,
        completed: completedList.length
      });
    } catch (err) {
      setError('Failed to load store inventory.');
    } finally {
      setLoading(false);
    }
  };

  const openConfirmModal = (batch) => {
    setSelectedBatch(batch);
    setConfirmForm({
      quantityReceived: batch.quantity.toString(),
      notes: `Received batch ${batch.batchId} at Hyderabad retail outlet. Visual inspection OK.`
    });
    setDiscrepancyForm({
      expectedQuantity: batch.quantity.toString(),
      receivedQuantity: batch.quantity.toString(),
      description: ''
    });
    setReportingDiscrepancy(false);
  };

  const handleConfirmReceipt = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        actorId: currentUser._id,
        eventType: 'RETAILER_RECEIPT',
        quantityReceived: Number(confirmForm.quantityReceived),
        notes: confirmForm.notes,
        location: currentUser.location || 'Kondapur, Hyderabad'
      };

      await api.confirmReceipt(selectedBatch.batchId, payload);
      setSelectedBatch(null);
      await loadRetailerData();
    } catch (err) {
      alert(err.message || 'Intake failed.');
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
        description: discrepancyForm.description || 'Quantity discrepancy reported by Retailer.'
      };

      await api.reportDiscrepancy(selectedBatch.batchId, payload);
      setSelectedBatch(null);
      await loadRetailerData();
    } catch (err) {
      alert(err.message || 'Failed to file discrepancy.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSellComplete = async (batchId) => {
    if (!window.confirm(`Mark Batch ${batchId} as fully sold and journey completed?`)) return;
    try {
      await api.completeBatch(batchId);
      await loadRetailerData();
    } catch (err) {
      alert(err.message || 'Failed to complete batch.');
    }
  };

  const incomingBatches = batches.filter(b => b.currentStatus === 'IN_TRANSIT');
  const inventoryBatches = batches.filter(b => b.currentStatus === 'AT_RETAILER');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b border-earth-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display flex items-center space-x-2">
            <Store className="w-8 h-8 text-primary-600" />
            <span>Retailer Store Dashboard</span>
          </h1>
          <p className="text-earth-500 text-xs mt-1">
            Logged in as {currentUser.name} • Location: {currentUser.organization || 'Vinod Fresh Outlet'}
          </p>
        </div>
        <button
          onClick={loadRetailerData}
          className="self-start md:self-auto flex items-center space-x-1 border border-earth-200 bg-white hover:bg-earth-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-earth-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload Inventory</span>
        </button>
      </div>

      {/* Grid of Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Incoming Deliveries</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{stats.incoming}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Store Batches In Stock</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.inventory}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Volume In Stock</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.quantity.toLocaleString()} kg</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Sold/Completed Batches</p>
          <p className="text-2xl font-black text-green-600 mt-1">{stats.completed}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xxs font-bold p-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Main Sections */}
      <div className="space-y-10">
        {/* Incoming Cargo Intake */}
        <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-base font-bold text-earth-900 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
              <span>Inbound Cargo Shipments (Awaiting Store Intake)</span>
            </h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-earth-400">Loading inbound cargo...</div>
          ) : incomingBatches.length === 0 ? (
            <div className="py-12 text-center text-xs text-earth-400">No shipments currently in-transit to this outlet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-6 py-4">Batch ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4 text-right">Expected Weight</th>
                    <th className="px-6 py-4 text-center">Pipeline State</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                  {incomingBatches.map((batch) => (
                    <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                      <td className="px-6 py-4">{batch.product}</td>
                      <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-2 bg-amber-50 text-amber-700 border border-amber-200 font-bold rounded text-[10px] uppercase tracking-wider py-0.5 animate-pulse">
                          In Transit
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openConfirmModal(batch)}
                          className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-4 py-2 rounded-xl transition-all shadow-xs"
                        >
                          Verify & Receive
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Current Active Inventory */}
        <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-base font-bold text-earth-900">Current Store Stock (Active Inventory)</h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-earth-400">Loading active stock...</div>
          ) : inventoryBatches.length === 0 ? (
            <div className="py-12 text-center text-xs text-earth-400">No active stock. Intake incoming shipments first.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-6 py-4">Batch ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4 text-right">Stock Weight</th>
                    <th className="px-6 py-4">Intake Date</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                  {inventoryBatches.map((batch) => (
                    <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                      <td className="px-6 py-4">{batch.product}</td>
                      <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                      <td className="px-6 py-4 font-normal text-earth-500">
                        {new Date(batch.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-2 bg-green-50 text-green-700 border border-green-200 font-bold rounded text-[10px] uppercase tracking-wider py-0.5">
                          On Sale / Stocked
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleSellComplete(batch.batchId)}
                          className="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg text-xxs"
                        >
                          Mark Completed
                        </button>
                        <a
                          href={`/trace/${batch.batchId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="border border-earth-200 bg-white hover:bg-earth-50 text-earth-700 font-bold px-3 py-1.5 rounded-lg transition-all inline-flex items-center space-x-1 text-xxs"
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

      {/* Confirmation Intake Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button onClick={() => setSelectedBatch(null)} className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400">
              <X className="w-5 h-5" />
            </button>
            <div className="mb-6">
              <h3 className="text-lg font-bold text-earth-900 mb-1">Verify Outlet Intake</h3>
              <p className="text-mono font-extrabold text-primary-600 text-xs">{selectedBatch.batchId} • {selectedBatch.product}</p>
            </div>

            <div className="flex border border-earth-200 rounded-xl p-1 bg-earth-50 mb-6 text-xs font-bold">
              <button
                type="button"
                onClick={() => setReportingDiscrepancy(false)}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  !reportingDiscrepancy ? 'bg-white text-earth-900 shadow-sm' : 'text-earth-500'
                }`}
              >
                Log Intake
              </button>
              <button
                type="button"
                onClick={() => setReportingDiscrepancy(true)}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  reportingDiscrepancy ? 'bg-red-600 text-white shadow-sm' : 'text-red-500'
                }`}
              >
                Audit Failure
              </button>
            </div>

            {!reportingDiscrepancy ? (
              <form onSubmit={handleConfirmReceipt} className="space-y-4 text-xs font-semibold text-earth-700">
                <div className="bg-primary-50 rounded-xl p-4 border border-primary-100 text-xxs text-primary-800 space-y-1 mb-2">
                  <p><span className="font-bold">Shipment Declared:</span> {selectedBatch.quantity} kg</p>
                </div>
                <div>
                  <label className="block mb-1">Intake Store Weight (kg)</label>
                  <input
                    type="number"
                    value={confirmForm.quantityReceived}
                    onChange={(e) => setConfirmForm(prev => ({ ...prev, quantityReceived: e.target.value }))}
                    className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  />
                  <p className="text-[10px] text-earth-400 mt-1 font-normal">
                    Discrepancy warning alerts trigger if this differs from expected {selectedBatch.quantity}kg.
                  </p>
                </div>
                <div>
                  <label className="block mb-1">Intake Notes</label>
                  <textarea
                    value={confirmForm.notes}
                    onChange={(e) => setConfirmForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-normal min-h-[75px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
                >
                  <span>{isSubmitting ? 'Verifying...' : 'Complete Intake'}</span>
                </button>
              </form>
            ) : (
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
                    <label className="block mb-1 text-red-600">Actual Intake (kg)</label>
                    <input
                      type="number"
                      value={discrepancyForm.receivedQuantity}
                      onChange={(e) => setDiscrepancyForm(prev => ({ ...prev, receivedQuantity: e.target.value }))}
                      className="w-full bg-earth-50 border border-red-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-bold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-1 text-red-600">Discrepancy Details</label>
                  <textarea
                    value={discrepancyForm.description}
                    onChange={(e) => setDiscrepancyForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-earth-50 border border-red-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-normal min-h-[100px]"
                    placeholder="Describe shrinkage reason, transport damage, decay..."
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
                >
                  <span>{isSubmitting ? 'Reporting...' : 'File Damage Discrepancy'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
