import React, { useState, useEffect } from 'react';
import { Briefcase, CheckCircle2, AlertTriangle, RefreshCw, X, ArrowRight, HelpCircle } from 'lucide-react';
import { api } from '../utils/api';

export default function BuyerDashboard({ currentUser }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Stats
  const [stats, setStats] = useState({ incoming: 0, received: 0, quantity: 0, alerts: 0 });

  // Receipt Modal State
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [confirmForm, setConfirmForm] = useState({ quantityReceived: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Discrepancy Form State
  const [reportingDiscrepancy, setReportingDiscrepancy] = useState(false);
  const [discrepancyForm, setDiscrepancyForm] = useState({ expectedQuantity: '', receivedQuantity: '', description: '' });

  useEffect(() => {
    loadBuyerData();
  }, [currentUser._id]);

  const loadBuyerData = async () => {
    setLoading(true);
    setError('');
    try {
      const allBatches = await api.getBatches();
      
      // Filter incoming (status CREATED)
      const incomingList = allBatches.filter(b => b.currentStatus === 'CREATED');

      // To find received batches, we check if they have a BUYER_RECEIPT event in their history, 
      // or if they are in WITH_BUYER / IN_TRANSIT / AT_RETAILER / COMPLETED states.
      // For simplicity in MVP, all batches not in 'CREATED' are considered received by the buyer
      // since the chain flows: CREATED -> WITH_BUYER -> ...
      const receivedList = allBatches.filter(b => b.currentStatus !== 'CREATED');
      const receivedQty = receivedList.reduce((sum, b) => sum + b.quantity, 0);

      // Fetch Alerts
      const allAlerts = await api.getAlerts();
      const openAlertsCount = allAlerts.length;

      setBatches(allBatches);
      setStats({
        incoming: incomingList.length,
        received: receivedList.length,
        quantity: receivedQty,
        alerts: openAlertsCount
      });
    } catch (err) {
      setError('Failed to fetch supply chain data.');
    } finally {
      setLoading(false);
    }
  };

  const openConfirmModal = (batch) => {
    setSelectedBatch(batch);
    setConfirmForm({
      quantityReceived: batch.quantity.toString(),
      notes: `Aggregated batch ${batch.batchId} at Pranay Agro warehouse.`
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
        eventType: 'BUYER_RECEIPT',
        quantityReceived: Number(confirmForm.quantityReceived),
        notes: confirmForm.notes,
        location: currentUser.location || 'Kurnool Town'
      };

      await api.confirmReceipt(selectedBatch.batchId, payload);
      setSelectedBatch(null);
      await loadBuyerData();
    } catch (err) {
      alert(err.message || 'Verification confirmation failed.');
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
        description: discrepancyForm.description || 'Quantity discrepancy reported by Aggregator.'
      };

      await api.reportDiscrepancy(selectedBatch.batchId, payload);
      setSelectedBatch(null);
      await loadBuyerData();
    } catch (err) {
      alert(err.message || 'Failed to file discrepancy.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const incomingBatches = batches.filter(b => b.currentStatus === 'CREATED');
  const receivedBatches = batches.filter(b => b.currentStatus !== 'CREATED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b border-earth-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display flex items-center space-x-2">
            <Briefcase className="w-8 h-8 text-primary-600" />
            <span>Buyer & Aggregator Dashboard</span>
          </h1>
          <p className="text-earth-500 text-xs mt-1">
            Logged in as {currentUser.name} • Agency: {currentUser.organization || 'Pranay Agro Ltd'}
          </p>
        </div>
        <button
          onClick={loadBuyerData}
          className="self-start md:self-auto flex items-center space-x-1 border border-earth-200 bg-white hover:bg-earth-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-earth-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload Incoming</span>
        </button>
      </div>

      {/* Grid of Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Incoming Shipments</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{stats.incoming}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Batches Received</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.received}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Total Volume Aggregated</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.quantity.toLocaleString()} kg</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">System Warnings</p>
          <p className="text-2xl font-black text-red-600 mt-1">{stats.alerts}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xxs font-bold p-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Main sections */}
      <div className="space-y-10">
        {/* Incoming Batches Awaiting Action */}
        <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-base font-bold text-earth-900 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
              <span>Incoming Shipments (Action Required)</span>
            </h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-earth-400">Loading incoming shipments...</div>
          ) : incomingBatches.length === 0 ? (
            <div className="py-12 text-center text-xs text-earth-400">
              No new incoming shipments awaiting aggregate receipt.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-6 py-4">Batch ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Farmer</th>
                    <th className="px-6 py-4 text-right">Declared Quantity</th>
                    <th className="px-6 py-4">Harvest Location</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                  {incomingBatches.map((batch) => (
                    <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                      <td className="px-6 py-4">{batch.product}</td>
                      <td className="px-6 py-4">{batch.farmerId ? batch.farmerId.name : 'Kiran'}</td>
                      <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                      <td className="px-6 py-4">{batch.farmerId ? batch.farmerId.location : 'Kurnool'}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-block px-2 bg-amber-50 text-amber-700 border border-amber-200 font-bold rounded text-[10px] uppercase tracking-wider py-0.5">
                          Awaiting Intake
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openConfirmModal(batch)}
                          className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-4 py-2 rounded-xl transition-all shadow-xs"
                        >
                          Confirm Intake
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Historically Received Batches */}
        <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-base font-bold text-earth-900">Historical Aggregations Registry</h3>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-earth-400">Loading historical intake...</div>
          ) : receivedBatches.length === 0 ? (
            <div className="py-12 text-center text-xs text-earth-400">No historical aggregates recorded.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-6 py-4">Batch ID</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Farmer</th>
                    <th className="px-6 py-4 text-right">Aggregate Weight</th>
                    <th className="px-6 py-4">Confirmed Date</th>
                    <th className="px-6 py-4 text-center">Pipeline State</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                  {receivedBatches.map((batch) => (
                    <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                      <td className="px-6 py-4">{batch.product}</td>
                      <td className="px-6 py-4">{batch.farmerId ? batch.farmerId.name : 'Kiran'}</td>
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

      {/* Confirmation & Discrepancy Modal Dialog */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setSelectedBatch(null)}
              className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-lg font-bold text-earth-900 mb-1">Incoming Batch Intake</h3>
              <p className="text-mono font-extrabold text-primary-600 text-xs">
                {selectedBatch.batchId} • {selectedBatch.product}
              </p>
            </div>

            {/* Toggle tabs within Modal */}
            <div className="flex border border-earth-200 rounded-xl p-1 bg-earth-50 mb-6 text-xs font-bold">
              <button
                type="button"
                onClick={() => setReportingDiscrepancy(false)}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  !reportingDiscrepancy ? 'bg-white text-earth-900 shadow-sm' : 'text-earth-500'
                }`}
              >
                Confirm Intake
              </button>
              <button
                type="button"
                onClick={() => setReportingDiscrepancy(true)}
                className={`flex-1 py-2 rounded-lg transition-all ${
                  reportingDiscrepancy ? 'bg-red-600 text-white shadow-sm' : 'text-red-500'
                }`}
              >
                Discrepancy Audit
              </button>
            </div>

            {!reportingDiscrepancy ? (
              /* Standard Confirmation Form */
              <form onSubmit={handleConfirmReceipt} className="space-y-4 text-xs font-semibold text-earth-700">
                <div className="bg-primary-50 rounded-xl p-4 border border-primary-100 text-xxs text-primary-800 space-y-1 mb-2">
                  <p><span className="font-bold">Farmer declared:</span> {selectedBatch.quantity} kg</p>
                  <p><span className="font-bold">Harvest Date:</span> {new Date(selectedBatch.harvestDate).toLocaleDateString()}</p>
                </div>

                <div>
                  <label className="block mb-1">Intake Received Weight (kg)</label>
                  <input
                    type="number"
                    value={confirmForm.quantityReceived}
                    onChange={(e) => setConfirmForm(prev => ({ ...prev, quantityReceived: e.target.value }))}
                    className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  />
                  <p className="text-[10px] text-earth-400 mt-1 font-normal">
                    Enter actual weight registered at intake. Discrepancy warnings trigger on values mismatching {selectedBatch.quantity}kg.
                  </p>
                </div>

                <div>
                  <label className="block mb-1">Aggregate Quality / Status Notes</label>
                  <textarea
                    value={confirmForm.notes}
                    onChange={(e) => setConfirmForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-normal min-h-[75px]"
                    placeholder="Describe crop freshness, packing conditions..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
                >
                  <span>{isSubmitting ? 'Confirming...' : 'Verify & Log Intake'}</span>
                </button>
              </form>
            ) : (
              /* Critical Discrepancy Reporting Form */
              <form onSubmit={handleDiscrepancySubmit} className="space-y-4 text-xs font-semibold text-earth-700">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1">Expected Weight (kg)</label>
                    <input
                      type="number"
                      disabled
                      value={discrepancyForm.expectedQuantity}
                      className="w-full bg-earth-100 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none text-earth-500 font-bold cursor-not-allowed"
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
                  <label className="block mb-1 text-red-600">Discrepancy / Damage Description</label>
                  <textarea
                    value={discrepancyForm.description}
                    onChange={(e) => setDiscrepancyForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-earth-50 border border-red-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-normal min-h-[100px]"
                    placeholder="State reason for weight loss, crop damages, or grade failures..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
                >
                  <span>{isSubmitting ? 'Reporting...' : 'File Discrepancy & Halt'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
