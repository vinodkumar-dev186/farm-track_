import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tractor, Briefcase, Truck, Store, Shield, ShieldCheck, ShieldAlert, Clock, AlertTriangle, ArrowLeft, ChevronDown, ChevronUp, MapPin, Scale, Calendar, HelpCircle } from 'lucide-react';
import { api } from '../utils/api';

export default function TracePage() {
  const { batchId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedEvents, setExpandedEvents] = useState({});

  useEffect(() => {
    async function loadTrace() {
      setLoading(true);
      setError('');
      try {
        const traceData = await api.getBatchDetails(batchId);
        setData(traceData);
        // Default expand first and last event
        if (traceData.events && traceData.events.length > 0) {
          const expandMap = {};
          traceData.events.forEach((evt, idx) => {
            if (idx === 0 || idx === traceData.events.length - 1) {
              expandMap[evt._id] = true;
            }
          });
          setExpandedEvents(expandMap);
        }
      } catch (err) {
        setError(err.message || 'Product batch not found.');
      } finally {
        setLoading(false);
      }
    }
    loadTrace();
  }, [batchId]);

  const toggleExpand = (id) => {
    setExpandedEvents(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-32 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-earth-500 font-semibold text-sm">Querying distributed database and anchoring verification records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 shadow-sm">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-earth-900 mb-2">Traceability Record Not Found</h2>
          <p className="text-earth-500 text-sm mb-6">{error}</p>
          <Link
            to="/scan"
            className="inline-flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Try Another Batch ID</span>
          </Link>
        </div>
      </div>
    );
  }

  const { batch, events, alerts, blockchainVerification } = data;

  // Map event types to icons and colors
  const eventConfig = {
    HARVEST: { icon: Tractor, color: 'text-green-600 bg-green-50 border-green-200', title: 'Farm Harvest' },
    BUYER_RECEIPT: { icon: Briefcase, color: 'text-amber-600 bg-amber-50 border-amber-200', title: 'Buyer Confirmation' },
    TRANSIT_PICKUP: { icon: Truck, color: 'text-blue-600 bg-blue-50 border-blue-200', title: 'Cold Chain Pickup' },
    TRANSIT_DELIVERY: { icon: Truck, color: 'text-blue-600 bg-blue-50 border-blue-200', title: 'Cold Chain Delivery' },
    RETAILER_RECEIPT: { icon: Store, color: 'text-teal-600 bg-teal-50 border-teal-200', title: 'Retailer Intake' },
    CORRECTION: { icon: AlertTriangle, color: 'text-red-600 bg-red-50 border-red-200', title: 'Custody Discrepancy' }
  };

  // Get status class for blockchain
  const getBlockchainBadge = (status) => {
    switch (status) {
      case 'Verified':
        return {
          bg: 'bg-green-50 border-green-200 text-green-700',
          icon: ShieldCheck,
          text: 'Blockchain Verified'
        };
      case 'Pending':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-700',
          icon: Clock,
          text: 'Pending Anchorage'
        };
      case 'Not Verified':
        return {
          bg: 'bg-red-50 border-red-200 text-red-700',
          icon: ShieldAlert,
          text: 'Verification Failed'
        };
      default:
        return {
          bg: 'bg-earth-100 border-earth-200 text-earth-600',
          icon: Shield,
          text: 'Simulation Mode'
        };
    }
  };

  const bcBadge = getBlockchainBadge(blockchainVerification.status);
  const BcIcon = bcBadge.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      {/* Back to Home button */}
      <Link to="/scan" className="inline-flex items-center space-x-1.5 text-xs font-semibold text-earth-500 hover:text-primary-600 transition-colors mb-6">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Trace Search</span>
      </Link>

      {/* Main Card Header */}
      <div className="bg-white border border-earth-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-earth-100 gap-4">
          <div>
            <span className="text-xxs uppercase tracking-widest font-extrabold text-primary-600 bg-primary-50 px-3 py-1 rounded-full border border-primary-100 mb-2 inline-block">
              {batch.product} Batch
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display">
              {batch.batchId}
            </h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className={`flex items-center space-x-1.5 border px-3 py-1.5 rounded-full text-xs font-bold ${bcBadge.bg}`}>
              <BcIcon className="w-4 h-4 shrink-0" />
              <span>{bcBadge.text}</span>
            </div>
          </div>
        </div>

        {/* Core batch specs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 text-sm">
          <div>
            <p className="text-xxs uppercase font-semibold text-earth-400 tracking-wider mb-1 flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Harvest Date</span>
            </p>
            <p className="font-bold text-earth-800">
              {new Date(batch.harvestDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
          
          <div>
            <p className="text-xxs uppercase font-semibold text-earth-400 tracking-wider mb-1 flex items-center space-x-1">
              <Scale className="w-3.5 h-3.5" />
              <span>Initial Quantity</span>
            </p>
            <p className="font-bold text-earth-800">{batch.quantity} kg</p>
          </div>

          <div>
            <p className="text-xxs uppercase font-semibold text-earth-400 tracking-wider mb-1 flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Harvest Location</span>
            </p>
            <p className="font-bold text-earth-800">{batch.farmerId ? batch.farmerId.location : 'Kurnool'}</p>
          </div>

          <div>
            <p className="text-xxs uppercase font-semibold text-earth-400 tracking-wider mb-1 flex items-center space-x-1">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Current Status</span>
            </p>
            <span className="inline-block px-2.5 py-0.5 bg-earth-100 text-earth-800 font-bold rounded text-xxs uppercase tracking-wider mt-0.5">
              {batch.currentStatus.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Blockchain Verification Box */}
      <div className="bg-primary-50 border border-primary-100 rounded-3xl p-6 shadow-sm mb-8">
        <h3 className="text-sm font-bold text-earth-900 mb-2 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-primary-600" />
          <span>Blockchain Integrity Verification</span>
        </h3>
        <p className="text-earth-600 text-xs leading-relaxed mb-4">
          Blockchain verifies the integrity of the recorded digital traceability information. It provides tamper-evident proof that the data shown has not been silently altered since it was originally logged on-chain.
        </p>

        <div className="bg-white bg-opacity-70 border border-primary-200 rounded-xl p-4 space-y-2 text-xxs font-mono text-earth-600 overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:justify-between">
            <span className="font-bold text-earth-800">Expected Batch Hash:</span>
            <span className="break-all">{blockchainVerification.expectedHash}</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:justify-between border-t border-primary-100 pt-2">
            <span className="font-bold text-earth-800">On-Chain Anchored Hash:</span>
            <span className="break-all">{blockchainVerification.actualHash || 'Not Anchored'}</span>
          </div>
          {blockchainVerification.txHash && (
            <div className="flex flex-col sm:flex-row sm:justify-between border-t border-primary-100 pt-2">
              <span className="font-bold text-earth-800">Transaction ID:</span>
              <a
                href={
                  blockchainVerification.status === 'Verified' && !blockchainVerification.txHash.startsWith('0xsimulated')
                    ? `https://sepolia.etherscan.io/tx/${blockchainVerification.txHash}`
                    : '#'
                }
                target="_blank"
                rel="noreferrer"
                className="text-primary-600 hover:underline break-all font-bold"
              >
                {blockchainVerification.txHash}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Discrepancy / Alerts Banner */}
      {alerts && alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-8">
          <h4 className="text-sm font-bold text-red-800 mb-2 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span>Supply Chain Activity Warnings ({alerts.length})</span>
          </h4>
          <ul className="space-y-1.5 list-disc list-inside text-xs text-red-700 font-semibold">
            {alerts.map(a => (
              <li key={a._id}>{a.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Vertical supply chain timeline */}
      <h3 className="text-lg font-bold text-earth-900 font-display mb-6 px-1">Recorded Journey History</h3>

      <div className="relative border-l-2 border-earth-200 ml-4 pl-8 space-y-8">
        {events.map((evt, idx) => {
          const config = eventConfig[evt.eventType] || { icon: HelpCircle, color: 'text-earth-600 bg-earth-50 border-earth-200', title: evt.eventType };
          const Icon = config.icon;
          const isOpen = !!expandedEvents[evt._id];

          return (
            <div key={evt._id} className="relative">
              {/* Event Timeline Icon node */}
              <span className={`absolute -left-[50px] top-0 w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-sm z-10 ${config.color}`}>
                <Icon className="w-5 h-5" />
              </span>

              {/* Event Card */}
              <div className="bg-white border border-earth-200 rounded-2xl p-5 shadow-xs transition-shadow hover:shadow-sm">
                <button
                  onClick={() => toggleExpand(evt._id)}
                  className="flex justify-between items-center w-full text-left"
                >
                  <div>
                    <h4 className="text-base font-bold text-earth-900">{config.title}</h4>
                    <div className="flex items-center space-x-2 text-xxs text-earth-500 font-medium mt-1">
                      <span>By {evt.actorName} ({evt.actorRole})</span>
                      <span>•</span>
                      <span>{new Date(evt.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-earth-400" /> : <ChevronDown className="w-4 h-4 text-earth-400" />}
                </button>

                {isOpen && (
                  <div className="border-t border-earth-100 mt-4 pt-4 text-xs text-earth-600 space-y-3 font-sans">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {evt.location && (
                        <div>
                          <p className="font-semibold text-earth-400 text-xxs uppercase tracking-wider mb-0.5">Location</p>
                          <p className="text-earth-800 font-bold">{evt.location}</p>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-earth-400 text-xxs uppercase tracking-wider mb-0.5">Quantity Confirmed</p>
                        <p className="text-earth-800 font-bold">{evt.quantity} kg</p>
                      </div>
                      
                      {/* Transporter specific details */}
                      {evt.vehicleNumber && (
                        <div>
                          <p className="font-semibold text-earth-400 text-xxs uppercase tracking-wider mb-0.5">Vehicle Plate Number</p>
                          <p className="text-earth-800 font-bold">{evt.vehicleNumber}</p>
                        </div>
                      )}
                      {evt.from && (
                        <div>
                          <p className="font-semibold text-earth-400 text-xxs uppercase tracking-wider mb-0.5">Route</p>
                          <p className="text-earth-800 font-bold">{evt.from} → {evt.to}</p>
                        </div>
                      )}
                    </div>

                    {evt.notes && (
                      <div className="bg-earth-50 rounded-xl p-3 border border-earth-100 mt-2">
                        <p className="font-semibold text-earth-400 text-xxs uppercase tracking-wider mb-1">Status Notes</p>
                        <p className="text-earth-700 italic">"{evt.notes}"</p>
                      </div>
                    )}

                    {/* Discrepancy indicator at this node */}
                    {idx > 0 && events[idx-1].quantity !== evt.quantity && (
                      <div className="flex items-center space-x-1.5 text-xxs font-bold text-red-600 bg-red-50 border border-red-100 rounded-lg p-2.5 mt-2">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Weight loss discrepancy detected! Expected {events[idx-1].quantity}kg from previous stage, received {evt.quantity}kg.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Farmer Certification details */}
      {batch.farmerId && batch.farmerId.certification && (
        <div className="bg-white border border-earth-200 rounded-3xl p-6 shadow-sm mt-8">
          <h4 className="text-sm font-bold text-earth-900 mb-3">Origin Farmer Certifications</h4>
          <div className="flex items-center justify-between border border-earth-100 bg-earth-50 rounded-xl p-4">
            <div>
              <p className="text-xs font-bold text-earth-800">{batch.farmerId.certification}</p>
              <p className="text-xxs text-earth-500">Certificate ID: {batch.farmerId.certificateId || 'FT-N/A'}</p>
            </div>
            <span className="text-xxs font-bold text-green-700 bg-green-100 px-3 py-1 rounded-full border border-green-200">
              Informational (Not Verified)
            </span>
          </div>
          <p className="text-earth-400 text-[10px] mt-2 italic text-center">
            Certifications are self-reported by the farmer profile and have not been independently validated.
          </p>
        </div>
      )}
    </div>
  );
}
