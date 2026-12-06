import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Box, Scale, AlertTriangle, CheckCircle, RefreshCw, X, ShieldAlert, ArrowRight, Eye, Flag, Trash2 } from 'lucide-react';
import { api } from '../utils/api';

export default function AdminDashboard({ currentUser }) {
  const [batches, setBatches] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin Actions State
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [flagNotes, setFlagNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const allBatches = await api.getBatches();
      const allAlerts = await api.getAlerts();
      const allUsers = await api.getUsers();
      const overview = await api.getAnalyticsOverview();

      setBatches(allBatches);
      setAlerts(allAlerts);
      setUsers(allUsers);
      setAnalytics(overview);
    } catch (err) {
      setError('Failed to fetch system operations data.');
    } finally {
      setLoading(false);
    }
  };

  const handleFlagBatch = async (e) => {
    e.preventDefault();
    if (!flagNotes) return;
    setIsSubmitting(true);
    try {
      await api.flagBatch(selectedBatch.batchId, flagNotes);
      setSelectedBatch(null);
      setFlagNotes('');
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to flag batch.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminComplete = async (batchId) => {
    if (!window.confirm(`Force complete Batch ${batchId}?`)) return;
    try {
      await api.completeBatch(batchId);
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to complete batch.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-earth-400">
        Loading system monitoring nodes...
      </div>
    );
  }

  const summary = analytics?.summary || {
    totalUsers: users.length,
    totalBatches: batches.length,
    activeBatches: batches.filter(b => b.currentStatus !== 'COMPLETED').length,
    completedBatches: batches.filter(b => b.currentStatus === 'COMPLETED').length,
    openAlerts: alerts.length,
    blockchainVerified: batches.filter(b => b.verificationStatus === 'Verified').length,
    totalQuantity: batches.reduce((sum, b) => sum + b.quantity, 0)
  };

  // Group status distribution
  const statusDist = {
    CREATED: batches.filter(b => b.currentStatus === 'CREATED').length,
    WITH_BUYER: batches.filter(b => b.currentStatus === 'WITH_BUYER').length,
    IN_TRANSIT: batches.filter(b => b.currentStatus === 'IN_TRANSIT').length,
    AT_RETAILER: batches.filter(b => b.currentStatus === 'AT_RETAILER').length,
    COMPLETED: batches.filter(b => b.currentStatus === 'COMPLETED').length
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b border-earth-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display flex items-center space-x-2">
            <ShieldCheck className="w-8 h-8 text-primary-600" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-earth-500 text-xs mt-1">
            System Operations Monitoring, Discrepancies, and Blockchain Anchorage Log
          </p>
        </div>
        <button
          onClick={loadAdminData}
          className="self-start md:self-auto flex items-center space-x-1 border border-earth-200 bg-white hover:bg-earth-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-earth-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Operations</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xxs font-bold p-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* KPI Stats Block */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10 text-earth-850">
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-150 flex items-center justify-center text-green-600">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-earth-400">Total Batches</p>
            <p className="text-lg font-black text-earth-900">{summary.totalBatches}</p>
          </div>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-150 flex items-center justify-center text-blue-600">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-earth-400">Volume Tracked</p>
            <p className="text-lg font-black text-earth-900">{summary.totalQuantity.toLocaleString()} kg</p>
          </div>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-150 flex items-center justify-center text-red-600">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-earth-400">Open Warnings</p>
            <p className="text-lg font-black text-red-650">{summary.openAlerts}</p>
          </div>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs flex items-center space-x-4">
          <div className="w-10 h-10 rounded-xl bg-primary-50 border border-primary-150 flex items-center justify-center text-primary-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-earth-400">On-Chain Verified</p>
            <p className="text-lg font-black text-primary-650">{summary.blockchainVerified}</p>
          </div>
        </div>
      </div>

      {/* Analytics Visual Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Status Distribution Custom SVG Graph */}
        <div className="bg-white border border-earth-200 rounded-3xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-earth-900 mb-6">Batches Status Distribution</h3>
          
          <div className="space-y-4 font-sans text-xs">
            {Object.keys(statusDist).map((status) => {
              const count = statusDist[status];
              const percent = summary.totalBatches > 0 ? (count / summary.totalBatches) * 100 : 0;
              const colorMap = {
                CREATED: 'bg-amber-400',
                WITH_BUYER: 'bg-blue-400',
                IN_TRANSIT: 'bg-purple-400',
                AT_RETAILER: 'bg-teal-400',
                COMPLETED: 'bg-green-500'
              };

              return (
                <div key={status} className="space-y-1 font-semibold text-earth-700">
                  <div className="flex justify-between text-xxs uppercase tracking-wider">
                    <span>{status.replace('_', ' ')}</span>
                    <span className="text-earth-400">{count} ({percent.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-earth-100 rounded-full overflow-hidden">
                    <div className={`h-full ${colorMap[status] || 'bg-earth-400'}`} style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* System Operations Logs (Recent Activity) */}
        <div className="bg-white border border-earth-200 rounded-3xl p-6 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-earth-900 mb-4">Immutable Event Operations Feed</h3>
          
          {analytics?.recentActivity && analytics.recentActivity.length > 0 ? (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 text-xs">
              {analytics.recentActivity.map((log) => (
                <div key={log._id} className="p-3 bg-earth-50 border border-earth-150 rounded-xl flex justify-between items-start gap-4">
                  <div>
                    <p className="font-bold text-earth-900">{log.eventType.replace('_', ' ')} — {log.batchId}</p>
                    <p className="text-earth-500 text-[10px] mt-0.5 font-normal">
                      Logged by {log.actorName} ({log.actorRole}) • {log.notes}
                    </p>
                  </div>
                  <span className="text-[10px] text-earth-400 font-semibold shrink-0 mt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-xs text-earth-400 py-16">No operations logged recently.</p>
          )}
        </div>
      </div>

      {/* Warning Logs & Batches grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Warning Logs Table */}
        <div className="lg:col-span-1 bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-earth-100 bg-white">
            <h3 className="text-sm font-bold text-earth-900 flex items-center space-x-1.5">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span>Warning & Discrepancy Alerts</span>
            </h3>
          </div>
          
          <div className="grow overflow-y-auto max-h-[400px]">
            {alerts.length === 0 ? (
              <p className="text-center text-xs text-earth-400 py-16">All systems nominal. No open warning flags.</p>
            ) : (
              <div className="divide-y divide-earth-100 text-xs font-semibold text-earth-700">
                {alerts.map(a => (
                  <div key={a._id} className="p-4 bg-red-50 bg-opacity-30 hover:bg-red-50 hover:bg-opacity-50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-red-800 text-xxs uppercase tracking-wider bg-red-100 px-2 py-0.5 rounded">
                        {a.type}
                      </span>
                      <span className="text-[10px] text-earth-400 font-normal">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-earth-900 font-bold mb-1">{a.batchId}</p>
                    <p className="text-earth-500 text-xxs font-normal leading-relaxed">{a.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Batches Operations Board */}
        <div className="lg:col-span-2 bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-earth-100 bg-white flex justify-between items-center">
            <h3 className="text-sm font-bold text-earth-900">Registered Batch Ledger</h3>
            <span className="text-xxs font-bold text-earth-500 bg-earth-100 px-2 rounded-full">
              {batches.length} Total
            </span>
          </div>

          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px] sticky top-0 z-10">
                  <th className="px-6 py-4">Batch ID</th>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4 text-right">Qty</th>
                  <th className="px-6 py-4 text-center">Verification</th>
                  <th className="px-6 py-4 text-center">Pipeline</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                {batches.map((batch) => (
                  <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                    <td className="px-6 py-4">{batch.product}</td>
                    <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase font-bold border ${
                        batch.verificationStatus === 'Verified' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-earth-50 text-earth-600 border-earth-200'
                      }`}>
                        {batch.verificationStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-block px-2.5 py-0.5 bg-earth-100 text-earth-800 font-bold rounded text-[10px] uppercase tracking-wider">
                        {batch.currentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedBatch(batch)}
                        title="Flag/Suspend Batch"
                        className="inline-flex items-center justify-center p-1.5 border border-red-200 bg-white rounded-lg text-red-600 hover:bg-red-50 transition-all"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                      
                      {batch.currentStatus !== 'COMPLETED' && (
                        <button
                          onClick={() => handleAdminComplete(batch.batchId)}
                          title="Force Complete Batch"
                          className="inline-flex items-center justify-center p-1.5 border border-green-200 bg-white rounded-lg text-green-600 hover:bg-green-50 transition-all"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      <a
                        href={`/trace/${batch.batchId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center p-1.5 border border-earth-200 bg-white rounded-lg text-earth-600 hover:bg-primary-50 transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Predefined Platform Users Directory */}
      <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden mt-10">
        <div className="px-6 py-5 border-b border-earth-100 bg-white">
          <h3 className="text-sm font-bold text-earth-900 flex items-center space-x-1.5">
            <Users className="w-5 h-5 text-primary-600" />
            <span>Platform Preloaded Demo Users Directory</span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Organization / Farm</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Contact Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-earth-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-earth-900">{u.name}</td>
                  <td className="px-6 py-4">{u.role}</td>
                  <td className="px-6 py-4">{u.organization || 'Platform Operator'}</td>
                  <td className="px-6 py-4">{u.location || 'Kurnool'}</td>
                  <td className="px-6 py-4 font-normal text-earth-500">{u.contact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Flag Suspension Dialog */}
      {selectedBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <button onClick={() => setSelectedBatch(null)} className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400">
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-lg font-bold text-red-900 mb-1 flex items-center space-x-1.5">
                <ShieldAlert className="w-5 h-5" />
                <span>Flag/Suspend Batch</span>
              </h3>
              <p className="text-mono font-extrabold text-red-600 text-xs">
                {selectedBatch.batchId} • {selectedBatch.product}
              </p>
            </div>

            <form onSubmit={handleFlagBatch} className="space-y-4 text-xs font-semibold text-earth-700">
              <div>
                <label className="block mb-1 text-red-600">Audit / Suspension Explanation</label>
                <textarea
                  value={flagNotes}
                  onChange={(e) => setFlagNotes(e.target.value)}
                  className="w-full bg-earth-50 border border-red-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-normal min-h-[100px]"
                  placeholder="Explain why this batch is flagged (e.g. cold chain violation, suspicious certifications)..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-650 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Flagging...' : 'Suspend Batch Ledger'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
