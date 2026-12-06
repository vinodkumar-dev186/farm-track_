import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, Search, Smartphone, Keyboard, ShieldAlert, ArrowRight } from 'lucide-react';

export default function ScannerPage() {
  const navigate = useNavigate();
  const [batchIdInput, setBatchIdInput] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('scan'); // 'scan' or 'manual'

  // Initialize html5-qrcode scanner when on 'scan' tab
  useEffect(() => {
    let scanner = null;
    if (activeTab === 'scan') {
      // Small timeout to ensure container is fully mounted in the DOM
      const timer = setTimeout(() => {
        try {
          scanner = new Html5QrcodeScanner(
            'qr-reader-container',
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
              aspectRatio: 1.0
            },
            /* verbose= */ false
          );

          scanner.render(
            (decodedText) => {
              // Successfully decoded QR code
              console.log("QR Decoded text:", decodedText);
              
              // Extract Batch ID from URL or code
              // e.g. "http://localhost:5173/trace/TOM-001" or simply "TOM-001"
              let extractedBatchId = decodedText;
              if (decodedText.includes('/trace/')) {
                const parts = decodedText.split('/trace/');
                extractedBatchId = parts[parts.length - 1];
              }

              // Stop scanner and navigate
              if (scanner) {
                scanner.clear().catch(err => console.error("Error clearing scanner:", err));
              }
              navigate(`/trace/${extractedBatchId}`);
            },
            (errorMessage) => {
              // Verbose scan failure, ignore mostly to avoid clogging logs
            }
          );
        } catch (err) {
          console.error("Failed to initialize html5-qrcode scanner:", err);
          setError("Webcam scanner could not be started. Please search manually or check camera permissions.");
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        if (scanner) {
          scanner.clear().catch(err => console.error("Failed to clear scanner on unmount:", err));
        }
      };
    }
  }, [activeTab, navigate]);

  const handleManualSearch = (e) => {
    e.preventDefault();
    setError('');
    const trimmed = batchIdInput.trim().toUpperCase();
    if (!trimmed) {
      setError('Please enter a valid Batch ID');
      return;
    }
    navigate(`/trace/${trimmed}`);
  };

  const handleDemoClick = (demoId) => {
    navigate(`/trace/${demoId}`);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-earth-900 tracking-tight font-display mb-2">
          Verify Batch Origin
        </h1>
        <p className="text-earth-500 text-xs max-w-xs mx-auto">
          Scan the FarmTrace QR code on shipping boxes or type the Batch ID code to trace the complete chain of custody.
        </p>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xxs font-bold p-3 rounded-xl mb-6 text-center flex items-center justify-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border border-earth-200 rounded-xl p-1 bg-white shadow-xs mb-6">
        <button
          onClick={() => setActiveTab('scan')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'scan' ? 'bg-primary-600 text-white shadow-sm' : 'text-earth-500 hover:text-earth-800'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Scan QR Code</span>
        </button>
        <button
          onClick={() => setActiveTab('manual')}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === 'manual' ? 'bg-primary-600 text-white shadow-sm' : 'text-earth-500 hover:text-earth-800'
          }`}
        >
          <Keyboard className="w-4 h-4" />
          <span>Manual Input</span>
        </button>
      </div>

      {/* Tab Contents */}
      <div className="bg-white border border-earth-200 rounded-3xl p-6 shadow-sm mb-8">
        {activeTab === 'scan' ? (
          <div>
            {/* QR Scanner Node */}
            <div id="qr-reader-container" className="overflow-hidden rounded-2xl border border-earth-150 bg-earth-50" />
            <p className="text-center text-[10px] text-earth-400 mt-4 leading-relaxed">
              Place the QR code inside the camera window. The scanner will automatically decode the batch identity and load the trace history.
            </p>
          </div>
        ) : (
          <form onSubmit={handleManualSearch} className="space-y-4">
            <div>
              <label htmlFor="batchId" className="block text-xxs uppercase tracking-wider font-semibold text-earth-500 mb-1.5">
                Batch Identification Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="batchId"
                  placeholder="e.g. TOM-001"
                  value={batchIdInput}
                  onChange={(e) => setBatchIdInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-earth-50 border border-earth-200 rounded-xl text-sm font-semibold text-earth-800 placeholder-earth-400 focus:outline-none focus:border-primary-500 transition-colors"
                />
                <Search className="w-5 h-5 text-earth-400 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm text-xs"
            >
              Verify Product Origin
            </button>
          </form>
        )}
      </div>

      {/* Preloaded Demo Codes for convenience */}
      <div className="border border-earth-200 bg-white rounded-2xl p-5 shadow-xs">
        <h3 className="text-xxs uppercase tracking-wider font-extrabold text-earth-800 mb-3 flex items-center space-x-1.5">
          <QrCode className="w-4 h-4 text-primary-600" />
          <span>Quick Demo Batches</span>
        </h3>
        <div className="space-y-2.5">
          <button
            onClick={() => handleDemoClick('TOM-001')}
            className="w-full flex items-center justify-between p-2.5 bg-earth-50 border border-earth-150 rounded-xl hover:bg-earth-100 transition-all text-xs font-semibold text-left"
          >
            <div>
              <span className="font-bold text-earth-900 block">TOM-001</span>
              <span className="text-[10px] text-earth-500 font-medium">Tomato • Kurnool to Hyderabad (Discrepancy)</span>
            </div>
            <ArrowRight className="w-4 h-4 text-earth-400" />
          </button>
          
          <button
            onClick={() => handleDemoClick('MNG-002')}
            className="w-full flex items-center justify-between p-2.5 bg-earth-50 border border-earth-150 rounded-xl hover:bg-earth-100 transition-all text-xs font-semibold text-left"
          >
            <div>
              <span className="font-bold text-earth-900 block">MNG-002</span>
              <span className="text-[10px] text-earth-500 font-medium">Mango • Kurnool to Secunderabad (In Transit)</span>
            </div>
            <ArrowRight className="w-4 h-4 text-earth-400" />
          </button>

          <button
            onClick={() => handleDemoClick('RIC-003')}
            className="w-full flex items-center justify-between p-2.5 bg-earth-50 border border-earth-150 rounded-xl hover:bg-earth-100 transition-all text-xs font-semibold text-left"
          >
            <div>
              <span className="font-bold text-earth-900 block">RIC-003</span>
              <span className="text-[10px] text-earth-500 font-medium">Rice • Kurnool (Created, Awaiting Aggregator)</span>
            </div>
            <ArrowRight className="w-4 h-4 text-earth-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
