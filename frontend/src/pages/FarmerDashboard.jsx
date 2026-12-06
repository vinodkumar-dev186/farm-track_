import React, { useState, useEffect } from 'react';
import { Tractor, Plus, QrCode, Search, ExternalLink, Download, FileText, CheckCircle2, ShieldCheck, RefreshCw, X, Copy } from 'lucide-react';
import { api } from '../utils/api';

export default function FarmerDashboard({ currentUser }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, completed: 0, quantity: 0 });
  const [error, setError] = useState('');

  // Profile fields state
  const [profile, setProfile] = useState({
    farmName: currentUser.organization || '',
    location: currentUser.location || '',
    contact: currentUser.contact || '',
    certification: currentUser.certification || '',
    certificateId: currentUser.certificateId || ''
  });
  const [profileSuccess, setProfileSuccess] = useState('');

  // Create batch form state
  const [form, setForm] = useState({
    batchId: '',
    product: 'Tomato',
    quantity: '',
    harvestDate: new Date().toISOString().substring(0, 10)
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBatch, setSuccessBatch] = useState(null); // Displays QR code dialog on creation success

  const productsList = ['Tomato', 'Mango', 'Rice', 'Potato', 'Chilli', 'Onion'];

  useEffect(() => {
    loadFarmerData();
  }, [currentUser._id]);

  // Suggest Batch ID based on product selection
  useEffect(() => {
    if (form.product) {
      const code = form.product.substring(0, 3).toUpperCase();
      const randNum = Math.floor(100 + Math.random() * 900);
      setForm(prev => ({
        ...prev,
        batchId: `${code}-${randNum}`
      }));
    }
  }, [form.product]);

  const loadFarmerData = async () => {
    setLoading(true);
    try {
      const data = await api.getFarmerBatches(currentUser._id);
      setBatches(data);
      
      // Calculate Stats
      const total = data.length;
      const active = data.filter(b => b.currentStatus !== 'COMPLETED').length;
      const completed = total - active;
      const quantity = data.reduce((sum, b) => sum + b.quantity, 0);
      
      setStats({ total, active, completed, quantity });
    } catch (err) {
      setError('Failed to load batch list.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    try {
      await api.updateFarmerProfile({
        userId: currentUser._id,
        ...profile
      });
      setProfileSuccess('Profile successfully updated!');
      // Update local storage representation
      const updatedUser = { ...currentUser, organization: profile.farmName, location: profile.location, contact: profile.contact, certification: profile.certification, certificateId: profile.certificateId };
      localStorage.setItem('farmtrace_user', JSON.stringify(updatedUser));
    } catch (err) {
      setError('Failed to update farmer profile.');
    }
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!form.batchId || !form.quantity || !form.harvestDate) {
      setError('Please fill in all creation fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        batchId: form.batchId.toUpperCase().trim(),
        product: form.product,
        quantity: Number(form.quantity),
        farmerId: currentUser._id,
        harvestDate: new Date(form.harvestDate).toISOString()
      };
      const created = await api.createBatch(payload);
      setSuccessBatch(created);
      
      // Refresh statistics and list
      await loadFarmerData();
      
      // Reset Form (product watcher will trigger ID reset)
      setForm(prev => ({
        ...prev,
        quantity: ''
      }));
    } catch (err) {
      setError(err.message || 'Error creating batch. Verify ID is unique.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyTraceLink = (batchId) => {
    const traceUrl = `${window.location.origin}/trace/${batchId}`;
    navigator.clipboard.writeText(traceUrl);
    alert('Traceability link copied to clipboard!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 pb-6 border-b border-earth-200 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display flex items-center space-x-2">
            <Tractor className="w-8 h-8 text-primary-600" />
            <span>Farmer Dashboard</span>
          </h1>
          <p className="text-earth-500 text-xs mt-1">
            Logged in as {currentUser.name} • Farm: {profile.farmName || 'Unregistered Farm'}
          </p>
        </div>
        <button
          onClick={loadFarmerData}
          className="self-start md:self-auto flex items-center space-x-1 border border-earth-200 bg-white hover:bg-earth-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-earth-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload Batches</span>
        </button>
      </div>

      {/* Grid of Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Total Batches</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Active Shipments</p>
          <p className="text-2xl font-black text-primary-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Completed Batches</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.completed}</p>
        </div>
        <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs">
          <p className="text-xxs uppercase tracking-wider font-semibold text-earth-400">Volume Harvested</p>
          <p className="text-2xl font-black text-earth-900 mt-1">{stats.quantity.toLocaleString()} kg</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Forms */}
        <div className="lg:col-span-1 space-y-8">
          {/* Create New Batch */}
          <div className="bg-white border border-earth-200 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-earth-900 mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-primary-600" />
              <span>Create New Batch</span>
            </h3>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xxs font-bold p-3 rounded-xl mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs font-semibold text-earth-700">
              <div>
                <label className="block mb-1">Select Crop/Product</label>
                <select
                  value={form.product}
                  onChange={(e) => setForm(prev => ({ ...prev, product: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                >
                  {productsList.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1">Batch Identification ID</label>
                <input
                  type="text"
                  value={form.batchId}
                  onChange={(e) => setForm(prev => ({ ...prev, batchId: e.target.value.toUpperCase() }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-mono font-bold"
                  placeholder="e.g. TOM-001"
                />
              </div>

              <div>
                <label className="block mb-1">Quantity Harvested (kg)</label>
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => setForm(prev => ({ ...prev, quantity: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  placeholder="e.g. 500"
                />
              </div>

              <div>
                <label className="block mb-1">Harvest Date</label>
                <input
                  type="date"
                  value={form.harvestDate}
                  onChange={(e) => setForm(prev => ({ ...prev, harvestDate: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-1.5"
              >
                <span>{isSubmitting ? 'Anchoring hash...' : 'Submit Harvest & Anchor'}</span>
              </button>
            </form>
          </div>

          {/* Farmer Profile Settings */}
          <div className="bg-white border border-earth-200 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-earth-900 mb-4">Farm Profile Details</h3>
            
            {profileSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-xxs font-bold p-3 rounded-xl mb-4">
                {profileSuccess}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs font-semibold text-earth-700">
              <div>
                <label className="block mb-1">Farm Organization Name</label>
                <input
                  type="text"
                  value={profile.farmName}
                  onChange={(e) => setProfile(prev => ({ ...prev, farmName: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  placeholder="Kiran's Organic Farms"
                />
              </div>
              <div>
                <label className="block mb-1">Farm Location Address</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  placeholder="Kurnool, Andhra Pradesh"
                />
              </div>
              <div>
                <label className="block mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={profile.contact}
                  onChange={(e) => setProfile(prev => ({ ...prev, contact: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                />
              </div>
              <div>
                <label className="block mb-1">Farming Certification</label>
                <input
                  type="text"
                  value={profile.certification}
                  onChange={(e) => setProfile(prev => ({ ...prev, certification: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                  placeholder="e.g. GlobalGAP Organic Certificate"
                />
              </div>
              <div>
                <label className="block mb-1">Certification Document ID</label>
                <input
                  type="text"
                  value={profile.certificateId}
                  onChange={(e) => setProfile(prev => ({ ...prev, certificateId: e.target.value }))}
                  className="w-full bg-earth-50 border border-earth-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary-500 font-bold"
                />
              </div>

              <button
                type="submit"
                className="w-full border border-earth-300 hover:border-earth-400 bg-white text-earth-800 font-bold py-2.5 rounded-xl transition-all"
              >
                Save Profile
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Batches Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-earth-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-earth-100 flex justify-between items-center bg-white">
              <h3 className="text-base font-bold text-earth-900">Harvest Records & Batches</h3>
              <span className="text-xxs font-extrabold text-earth-500 bg-earth-100 px-2.5 py-1 rounded-full">
                {batches.length} Registered
              </span>
            </div>

            {loading ? (
              <div className="py-20 text-center text-xs text-earth-400">Loading batch registries...</div>
            ) : batches.length === 0 ? (
              <div className="py-20 text-center text-xs text-earth-400">
                No batches created yet. Fill out the form to register your first harvest.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans">
                  <thead>
                    <tr className="bg-earth-50 border-b border-earth-100 text-earth-400 font-semibold uppercase tracking-wider text-[10px]">
                      <th className="px-6 py-4">Batch ID</th>
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4 font-normal">Harvest Date</th>
                      <th className="px-6 py-4 text-right">Quantity</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-earth-100 font-semibold text-earth-700">
                    {batches.map((batch) => (
                      <tr key={batch._id} className="hover:bg-earth-50 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-earth-900">{batch.batchId}</td>
                        <td className="px-6 py-4">{batch.product}</td>
                        <td className="px-6 py-4 font-normal text-earth-500">
                          {new Date(batch.harvestDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">{batch.quantity} kg</td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-block px-2.5 py-0.5 bg-earth-100 text-earth-800 font-bold rounded text-[10px] uppercase tracking-wider">
                            {batch.currentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => setSuccessBatch(batch)}
                            title="View/Print QR Code"
                            className="inline-flex items-center justify-center p-1.5 border border-earth-200 bg-white rounded-lg text-earth-600 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          
                          <a
                            href={`/trace/${batch.batchId}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center p-1.5 border border-earth-200 bg-white rounded-lg text-earth-600 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 transition-all"
                          >
                            <ExternalLink className="w-4 h-4" />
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
      </div>

      {/* QR Code Dialog Overlay */}
      {successBatch && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black bg-opacity-45 p-4 animate-fade-in">
          <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <button
              onClick={() => setSuccessBatch(null)}
              className="absolute top-4 right-4 p-1 hover:bg-earth-100 rounded-full text-earth-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-green-50 rounded-full text-xxs font-bold text-green-700 border border-green-100 mb-4">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600 animate-pulse" />
                <span>On-Chain Anchored</span>
              </span>

              <h3 className="text-lg font-bold text-earth-900 mb-1">Batch Identifier QR Code</h3>
              <p className="text-mono font-extrabold text-primary-600 text-sm mb-4">{successBatch.batchId}</p>

              {/* QR Image Box */}
              <div className="border border-earth-150 bg-earth-50 rounded-2xl p-4 inline-block mb-6 shadow-inner">
                <img
                  src={successBatch.qrUrl}
                  alt={`QR Code for batch ${successBatch.batchId}`}
                  className="w-44 h-44 mx-auto"
                />
              </div>

              <div className="space-y-2.5">
                <a
                  href={successBatch.qrUrl}
                  download={`FarmTrace-QR-${successBatch.batchId}.png`}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 rounded-xl transition-all shadow-sm text-xs flex items-center justify-center space-x-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Download QR Image</span>
                </a>
                
                <button
                  onClick={() => copyTraceLink(successBatch.batchId)}
                  className="w-full border border-earth-300 hover:border-earth-400 bg-white text-earth-800 font-bold py-2.5 rounded-xl transition-all text-xs flex items-center justify-center space-x-1.5"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Traceability Link</span>
                </button>
              </div>

              <p className="text-[10px] text-earth-400 mt-4 leading-relaxed">
                Attach this QR code to the harvesting bins or crates. Shipping operators can scan it to claim handovers.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
