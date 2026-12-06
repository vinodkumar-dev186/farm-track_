import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tractor, Briefcase, Truck, Store, User, CheckCircle2, Shield, Activity, RefreshCw, BarChart3, AlertTriangle } from 'lucide-react';
import { api } from '../utils/api';

export default function LandingPage() {
  const [stats, setStats] = useState({
    totalBatches: 3,
    activeBatches: 2,
    totalQuantity: 1800,
    openAlerts: 1,
    blockchainVerified: 3
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await api.getAnalyticsOverview();
        if (data && data.summary) {
          setStats(data.summary);
        }
      } catch (err) {
        console.warn("Failed to load live landing stats, using preloaded fallback", err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const supplyChainNodes = [
    { label: 'Farmer', icon: Tractor, desc: 'Harvests & Registers Batch', color: 'text-green-600 bg-green-50' },
    { label: 'Buyer', icon: Briefcase, desc: 'Aggregates & Grades Batch', color: 'text-amber-600 bg-amber-50' },
    { label: 'Transporter', icon: Truck, desc: 'Maintains Cold Chain Logistics', color: 'text-blue-600 bg-blue-50' },
    { label: 'Retailer', icon: Store, desc: 'Displays Fresh to Consumer', color: 'text-teal-600 bg-teal-50' },
    { label: 'Consumer', icon: User, desc: 'Scans QR to Trace Origin', color: 'text-purple-600 bg-purple-50' }
  ];

  return (
    <div className="bg-earth-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-20 sm:pt-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-primary-50 rounded-full text-xs font-bold text-primary-700 border border-primary-100 mb-6">
              <Shield className="w-3.5 h-3.5" />
              <span>Blockchain Enabled Traceability</span>
            </span>
            
            <h1 className="text-4xl sm:text-6xl font-extrabold text-earth-900 tracking-tight font-display mb-6 leading-tight">
              Know Where Your <span className="text-primary-600">Food</span> Comes From.
            </h1>
            
            <p className="text-lg text-earth-600 max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
              Track agricultural products from farm to market with QR-powered traceability and blockchain-backed records. Verified at every single step.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/scan"
                className="w-full sm:w-auto text-center bg-primary-600 hover:bg-primary-700 text-white font-bold px-8 py-4 rounded-xl shadow-md transition-all hover:scale-[1.02]"
              >
                Trace a Product
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto text-center border border-earth-300 hover:border-earth-400 bg-white text-earth-800 font-bold px-8 py-4 rounded-xl transition-all"
              >
                Enter Platform
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Supply Chain Flow */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-earth-200 rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display mb-2">
              Chain of Custody Pipeline
            </h2>
            <p className="text-earth-500 text-sm">
              How a single agricultural batch moves through handovers under continuous tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 relative">
            {supplyChainNodes.map((node, idx) => {
              const Icon = node.icon;
              return (
                <div key={node.label} className="flex flex-col items-center text-center relative z-10">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border border-earth-100 shadow-sm mb-4 ${node.color}`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-bold text-earth-900 mb-1">{node.label}</h4>
                  <p className="text-xs text-earth-500 max-w-[150px]">{node.desc}</p>

                  {/* Horizontal Arrow between cards for large screens */}
                  {idx < 4 && (
                    <div className="hidden lg:block absolute left-[60%] top-8 w-[80%] h-0.5 border-t-2 border-dashed border-earth-200" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Intelligence Stats */}
      <section className="py-12 bg-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display text-primary-300">
                {stats.totalBatches}
              </p>
              <p className="text-xs uppercase tracking-wider font-semibold text-primary-200 mt-2">Active Batches</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display text-primary-300">
                {stats.totalQuantity.toLocaleString()} kg
              </p>
              <p className="text-xs uppercase tracking-wider font-semibold text-primary-200 mt-2">Quantity Tracked</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display text-primary-300">
                {stats.openAlerts}
              </p>
              <p className="text-xs uppercase tracking-wider font-semibold text-primary-200 mt-2">Open Issues / Discrepancies</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display text-primary-300 text-green-300">
                {stats.blockchainVerified}
              </p>
              <p className="text-xs uppercase tracking-wider font-semibold text-primary-200 mt-2">Anchored on Chain</p>
            </div>
          </div>
        </div>
      </section>

      {/* How FarmTrace Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-earth-900 tracking-tight font-display mb-3">
              How FarmTrace Works
            </h2>
            <p className="text-earth-500 text-sm">
              Standard operating procedures safeguarding food transparently from planting to checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-earth-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <span className="text-3xl font-extrabold text-primary-600 block mb-4 font-display">01</span>
              <h3 className="text-lg font-bold text-earth-900 mb-2">Create a Batch</h3>
              <p className="text-earth-600 text-sm leading-relaxed">
                Farmer registers details such as harvest date, initial weight, and organic certifications into the digital registry.
              </p>
            </div>
            <div className="border border-earth-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <span className="text-3xl font-extrabold text-primary-600 block mb-4 font-display">02</span>
              <h3 className="text-lg font-bold text-earth-900 mb-2">Generate QR Code</h3>
              <p className="text-earth-600 text-sm leading-relaxed">
                A unique Batch ID and digital identifier (QR) are generated, printed, and attached to batch bins, pallets, or crates.
              </p>
            </div>
            <div className="border border-earth-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <span className="text-3xl font-extrabold text-primary-600 block mb-4 font-display">03</span>
              <h3 className="text-lg font-bold text-earth-900 mb-2">Log Handovers</h3>
              <p className="text-earth-600 text-sm leading-relaxed">
                As buyers, transporters, and retailers assume custody, they log receipt weights and transit details to trace any shrinkage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why FarmTrace & Blockchain */}
      <section className="py-20 bg-earth-50 border-t border-b border-earth-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-extrabold text-earth-900 tracking-tight font-display mb-6">
              Immutable Anchoring Proof
            </h2>
            <p className="text-earth-600 text-sm leading-relaxed mb-6">
              While detailed operational metrics like locations, temperatures, and notes are managed in a high-performance MongoDB database, crucial metadata hashes are recorded on an EVM-compatible blockchain.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-earth-900">Tamper-Evident History</h4>
                  <p className="text-xs text-earth-500">Historical records cannot be modified without breaking the cryptographic hash mismatch on verification checks.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-earth-900">Decentralized Trust</h4>
                  <p className="text-xs text-earth-500">Proof is anchored onto blockchain nodes, validating batch authenticity without relying on central database administrators.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-earth-200 rounded-3xl p-8 shadow-sm">
            <h3 className="text-lg font-bold text-earth-900 mb-4 flex items-center space-x-2">
              <Activity className="w-5 h-5 text-primary-600 animate-pulse" />
              <span>Supply Chain Intelligence Engine</span>
            </h3>
            <p className="text-earth-500 text-xs mb-6">
              FarmTrace monitors pipeline events using rule-based metrics to generate live alerts.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-50 border border-red-100 rounded-xl">
                <div className="flex items-center space-x-2 text-red-700 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span>Quantity mismatch warning</span>
                </div>
                <span className="text-xxs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">-20 kg loss</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-100 rounded-xl">
                <div className="flex items-center space-x-2 text-amber-700 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Awaiting Confirmation</span>
                </div>
                <span className="text-xxs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Pending (Buyer)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trace your product CTA */}
      <section className="py-20 bg-white text-center">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="text-3xl font-extrabold text-earth-900 font-display mb-4">
            Verify Your Batch Now
          </h2>
          <p className="text-earth-500 text-sm mb-8">
            Are you a consumer standing in front of a market shelf? Scan the product QR code or enter your batch number directly to verify its origin.
          </p>
          <Link
            to="/scan"
            className="inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white font-bold px-8 py-4 rounded-xl shadow-md transition-all hover:scale-[1.02]"
          >
            <span>Trace Product Journey</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
