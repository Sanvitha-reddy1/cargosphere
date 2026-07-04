import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getSessionState,
  verifyScan,
  confirmPlacement,
  findBoxLocation
} from '../services/loadingSessionService.js';
import CargoVisualizer3D from '../components/CargoVisualizer3D.jsx';
import {
  ArrowLeft,
  Scan,
  CheckCircle,
  XCircle,
  HelpCircle,
  MapPin,
  Clock,
  Compass,
  AlertTriangle,
  RotateCw,
  Search,
  Package,
  Layers,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

const WorkerGuidedLoadingPage = () => {
  const { shipmentId } = useParams();
  const navigate = useNavigate();

  // API State
  const [shipment, setShipment] = useState(null);
  const [session, setSession] = useState(null);
  const [progress, setProgress] = useState({
    totalBoxes: 0,
    loadedBoxes: 0,
    remainingBoxes: 0,
    percentage: 0,
    currentStep: 1,
    nextGroupItems: [],
    estimatedRemainingTime: 0,
    status: 'Pending'
  });
  const [loading, setLoading] = useState(true);

  // Scanner & UI State
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState(null); // { success: boolean, match: boolean, expectedItem, scannedItem }
  const [step, setStep] = useState(1); // 1 = Scan expected item, 2 = Place item in truck
  const [toast, setToast] = useState(null); // { type: 'success'|'error', text: string }
  const [findBoxDetails, setFindBoxDetails] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchSessionState();
  }, [shipmentId]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchSessionState = async () => {
    try {
      setLoading(true);
      const data = await getSessionState(shipmentId);
      if (data.success) {
        setShipment(data.shipment);
        setSession(data.session);
        setProgress(data.progress);
        
        // Auto-configure the step based on whether we already have a successful scan waiting for placement
        setStep(1);
        setScanResult(null);
        setScanInput('');
      }
    } catch (err) {
      showToast('error', err || 'Failed to fetch session state');
    } finally {
      setLoading(false);
    }
  };

  const handleScanSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!scanInput.trim()) return;

    try {
      const data = await verifyScan(shipmentId, scanInput);
      if (data.success) {
        setScanResult({
          success: true,
          match: true,
          expectedItem: data.expectedItem
        });
        setStep(2);
        showToast('success', `Valid barcode! Correct box detected: ${data.expectedItem.sku}`);
      }
    } catch (err) {
      // The API returns a 400 with the comparison if it fails
      showToast('error', err || 'Incorrect barcode scanned.');
      // Attempt to load the failure comparison context
      if (err.includes('Incorrect Box Scanned')) {
        // Parse mock failure state manually for prototype
        const expectedSku = progress.nextGroupItems[0]?.sku || 'SKU-UNKNOWN';
        setScanResult({
          success: false,
          match: false,
          expectedItem: progress.nextGroupItems[0] || { sku: expectedSku, productName: 'Expected Box' }
        });
      }
    }
  };

  const handleConfirmPlacement = async () => {
    if (!scanResult || !scanResult.expectedItem) return;
    try {
      const boxLabel = scanResult.expectedItem.boxLabel;
      const data = await confirmPlacement(shipmentId, boxLabel);
      if (data.success) {
        showToast('success', data.message || 'Placement confirmed!');
        if (data.isCompleted) {
          setProgress(prev => ({ ...prev, status: 'Loading Completed', percentage: 100 }));
        } else {
          // Re-fetch progress and clear scanner
          await fetchSessionState();
        }
      }
    } catch (err) {
      showToast('error', err || 'Failed to confirm placement');
    }
  };

  const handleFindBox = async () => {
    const nextExpected = progress.nextGroupItems[0];
    if (!nextExpected) return;
    try {
      const data = await findBoxLocation(nextExpected.sku);
      if (data.success) {
        setFindBoxDetails(data.product);
        setModalOpen(true);
      }
    } catch (err) {
      showToast('error', err || 'Could not find product location');
    }
  };

  // Quick helper to auto-fill the correct barcode for testing/demo
  const handleQuickScan = (correct = true) => {
    const nextExpected = progress.nextGroupItems[0];
    if (!nextExpected) return;
    
    if (correct) {
      setScanInput(`BAR-${nextExpected.sku}`);
    } else {
      setScanInput('BAR-WRONG-SKU-999');
    }
  };

  if (loading && !shipment) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center flex-col gap-4 font-sans">
        <div className="h-10 w-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm font-semibold text-slate-400">Loading loading directions...</span>
      </div>
    );
  }

  const nextExpectedItem = progress.nextGroupItems[0];
  const activeIndex = progress.loadedBoxes; // current index we are packing

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative overflow-hidden">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl border flex items-center gap-3 shadow-2xl animate-slide-up ${
          toast.type === 'success' 
            ? 'bg-emerald-950/90 border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-950/90 border-rose-500/20 text-rose-400'
        }`}>
          {toast.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
          <span className="text-sm font-semibold">{toast.text}</span>
        </div>
      )}

      {/* Header bar */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/worker/dashboard')}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-smooth"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-px w-4 bg-slate-800 hidden sm:block"></div>
          <div>
            <h1 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              Guided Loading: {shipment?.shipmentId}
            </h1>
            <span className="text-2xs font-semibold text-slate-500 uppercase block">
              Dest: {shipment?.destination} | Truck: {shipment?.truck?.truckNumber}
            </span>
          </div>
        </div>

        {/* Global Progress */}
        <div className="flex items-center gap-6">
          <div className="text-right hidden md:block">
            <span className="text-slate-400 text-xs font-semibold block">PROGRESS: {progress.percentage}%</span>
            <span className="text-slate-500 text-2xs block uppercase tracking-wider">
              {progress.loadedBoxes} / {progress.totalBoxes} PACKAGES PLACED
            </span>
          </div>
          <div className="w-24 bg-slate-800 h-2.5 rounded-full overflow-hidden hidden md:block">
            <div 
              className="bg-brand-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            ></div>
          </div>
        </div>
      </header>

      {/* Main split-pane content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* Left Control Panel */}
        <div className="w-full lg:w-96 bg-slate-900 border-r border-slate-800 flex flex-col overflow-y-auto z-10 shadow-lg">
          
          {/* Active Status Display */}
          <div className="p-5 border-b border-slate-800 bg-slate-950/40">
            <div className="flex justify-between items-center mb-3">
              <span className="text-2xs font-bold text-slate-500 uppercase tracking-widest block">Loading Queue</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-400 bg-brand-950/60 border border-brand-900/30 px-2 py-0.5 rounded-full">
                <Layers className="h-3.5 w-3.5" />
                Step Group {progress.currentStep}
              </span>
            </div>

            {progress.status === 'Loading Completed' ? (
              <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-center space-y-3">
                <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-400 uppercase">Shipment Fully Loaded!</h3>
                <p className="text-xs text-slate-400">All packages verified and securely placed in the truck container.</p>
                <button
                  onClick={() => navigate('/worker/dashboard')}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl text-xs transition-smooth"
                >
                  Return to Dashboard
                </button>
              </div>
            ) : !nextExpectedItem ? (
              <div className="text-slate-400 text-xs py-4 text-center">No items left to load!</div>
            ) : (
              <div className="space-y-4">
                {/* Target box summary */}
                <div className="bg-slate-900/80 border border-slate-800/80 p-4 rounded-xl space-y-3 relative overflow-hidden">
                  {nextExpectedItem.fragile && (
                    <div className="absolute top-0 right-0 bg-rose-500/10 border-b border-l border-rose-500/20 text-rose-400 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-bl">
                      FRAGILE
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-3xs font-bold text-brand-400 uppercase tracking-wider block">TARGET CONTAINER</span>
                    <h3 className="text-sm font-bold text-white leading-snug">{nextExpectedItem.productName}</h3>
                    <p className="text-xs text-slate-400">SKU: <span className="font-semibold text-slate-200">{nextExpectedItem.sku}</span></p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-slate-800/50 pt-2.5 text-2xs text-slate-400">
                    <div>
                      <span className="text-slate-500 block">Dimensions</span>
                      <span className="font-bold text-slate-300">
                        {nextExpectedItem.length}m × {nextExpectedItem.width}m × {nextExpectedItem.height}m
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Weight</span>
                      <span className="font-bold text-slate-300">{nextExpectedItem.weight} kg</span>
                    </div>
                  </div>
                </div>

                {/* Helper action buttons */}
                <div className="flex gap-2 text-2xs font-bold uppercase">
                  <button 
                    onClick={handleFindBox}
                    className="flex-1 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/30 flex items-center justify-center gap-1.5 transition-smooth"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Locate Box
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Scanner Simulation Interface */}
          {progress.status !== 'Loading Completed' && nextExpectedItem && (
            <div className="p-5 flex-1 flex flex-col gap-5">
              {/* Scan Mode Block */}
              <div className="space-y-3">
                <span className="text-2xs font-bold text-slate-500 uppercase tracking-widest block">
                  {step === 1 ? 'Step 1: Scan Product' : 'Step 2: Confirm Location'}
                </span>

                {step === 1 ? (
                  <form onSubmit={handleScanSubmit} className="space-y-3">
                    <div className="relative">
                      <input 
                        type="text"
                        value={scanInput}
                        onChange={(e) => setScanInput(e.target.value)}
                        placeholder="Scan or Type Barcode (e.g. BAR-SKU-ELE-1001)"
                        className="w-full bg-slate-950 border border-slate-800 focus:border-brand-500 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold placeholder:text-slate-500 focus:outline-none transition-smooth"
                      />
                      <Scan className="absolute left-3 top-3.5 h-4.5 w-4.5 text-slate-500" />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/10 transition-smooth"
                      >
                        Verify Scan
                      </button>
                    </div>

                    {/* Quick Simulation Shortcuts */}
                    <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/40 space-y-2">
                      <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-widest block">Prototype Shortcuts</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickScan(true)}
                          className="flex-1 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/10 text-3xs font-bold uppercase rounded transition-smooth"
                        >
                          Match Barcode
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickScan(false)}
                          className="flex-1 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/10 text-3xs font-bold uppercase rounded transition-smooth"
                        >
                          Mismatch
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    {/* Successful verify panel */}
                    <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase">Verification Passed</h4>
                        <p className="text-2xs text-slate-300">
                          Package {scanResult.expectedItem.sku} is verified. Place it in the highlighted truck location.
                        </p>
                      </div>
                    </div>

                    {/* Placement Instructions card */}
                    <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 space-y-3">
                      <span className="text-3xs font-bold text-slate-500 uppercase block tracking-wider">Placement Directions</span>
                      
                      <div className="space-y-2.5 text-2xs text-slate-300">
                        <div className="flex items-center gap-2">
                          <Compass className="h-4 w-4 text-brand-400 shrink-0" />
                          <span>Coordinates: <span className="text-white font-bold">X={nextExpectedItem.x}, Y={nextExpectedItem.y}, Z={nextExpectedItem.z}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <RotateCw className="h-4 w-4 text-brand-400 shrink-0" />
                          <span>Face Direction: <span className="text-white font-bold">Label Facing Outward</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                          <span>Constraint: <span className="text-white font-bold">Maintain 5 cm side clearance</span></span>
                        </div>
                      </div>

                      {/* Instructions details */}
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-3xs font-semibold text-slate-400 space-y-1.5">
                        <span className="block text-slate-500 uppercase tracking-widest">Stack Guidelines</span>
                        <p>1. Place this box firmly against the left wall of the truck cargo body.</p>
                        <p>2. Do not stack heavy non-stackable items above this box.</p>
                      </div>
                    </div>

                    <button
                      onClick={handleConfirmPlacement}
                      className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/10 hover:shadow-brand-600/25 active:scale-[0.98] transition-all duration-300"
                    >
                      Confirm Placement & Next Box
                    </button>
                    <button
                      onClick={() => setStep(1)}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold py-2 rounded-xl text-xs transition-smooth"
                    >
                      Re-scan Box
                    </button>
                  </div>
                )}
              </div>

              {/* Group timeline sequence display */}
              <div className="mt-auto border-t border-slate-800/60 pt-4 space-y-3">
                <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-widest block">Group Timeline Sequence</span>
                <div className="flex flex-col gap-2">
                  <div className={`p-2.5 rounded-lg border text-2xs font-semibold flex justify-between items-center ${
                    progress.currentStep === 1 
                      ? 'bg-brand-500/5 border-brand-500/20 text-white' 
                      : 'bg-slate-950/20 border-slate-900/60 text-slate-500'
                  }`}>
                    <span>Phase 1: Base Heavy Cargo</span>
                    {progress.currentStep > 1 ? (
                      <span className="text-emerald-400 font-bold text-3xs uppercase bg-emerald-500/10 px-1.5 py-0.5 rounded">DONE</span>
                    ) : (
                      <span className="text-brand-400 font-bold text-3xs uppercase animate-pulse">ACTIVE</span>
                    )}
                  </div>
                  <div className={`p-2.5 rounded-lg border text-2xs font-semibold flex justify-between items-center ${
                    progress.currentStep === 2 
                      ? 'bg-brand-500/5 border-brand-500/20 text-white' 
                      : 'bg-slate-950/20 border-slate-900/60 text-slate-500'
                  }`}>
                    <span>Phase 2: Mid-tier Stacking</span>
                    {progress.currentStep > 2 ? (
                      <span className="text-emerald-400 font-bold text-3xs uppercase bg-emerald-500/10 px-1.5 py-0.5 rounded">DONE</span>
                    ) : progress.currentStep === 2 ? (
                      <span className="text-brand-400 font-bold text-3xs uppercase animate-pulse">ACTIVE</span>
                    ) : (
                      <span className="text-slate-600 text-3xs uppercase">PENDING</span>
                    )}
                  </div>
                  <div className={`p-2.5 rounded-lg border text-2xs font-semibold flex justify-between items-center ${
                    progress.currentStep === 3 
                      ? 'bg-brand-500/5 border-brand-500/20 text-white' 
                      : 'bg-slate-950/20 border-slate-900/60 text-slate-500'
                  }`}>
                    <span>Phase 3: Top Tier & Fragile</span>
                    {progress.currentStep === 3 ? (
                      <span className="text-brand-400 font-bold text-3xs uppercase animate-pulse">ACTIVE</span>
                    ) : (
                      <span className="text-slate-600 text-3xs uppercase">PENDING</span>
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Right 3D Visualizer Panel */}
        <div className="flex-1 bg-slate-950 p-6 flex flex-col gap-4 overflow-hidden relative">
          
          {/* Header instructions block inside 3D frame */}
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 z-10 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-brand-500/10 text-brand-400 rounded-xl flex items-center justify-center">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI 3D Target Placement Guidance</h3>
                <p className="text-2xs text-slate-400 mt-0.5">
                  Follow the highlighted neon position coordinates and direction cone.
                </p>
              </div>
            </div>

            {nextExpectedItem && (
              <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800/80 flex items-center gap-2 text-2xs font-semibold text-slate-300">
                <Package className="h-4 w-4 text-brand-400" />
                <span>Next SKU: {nextExpectedItem.sku}</span>
              </div>
            )}
          </div>

          {/* Interactive Visualizer Canvas */}
          <div className="flex-1 bg-slate-900 border border-slate-800/60 rounded-3xl overflow-hidden relative flex flex-col shadow-inner">
            <CargoVisualizer3D
              packedItems={shipment?.loadingPlan?.packedItems || []}
              truckDimensions={shipment?.truck?.interiorDimensions}
              highlightIndex={activeIndex}
              showOnlyLoadedAndActive={true}
            />
          </div>

        </div>

      </div>

      {/* Find Box Warehouse Locator Modal */}
      {modalOpen && findBoxDetails && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Warehouse Location Finder</h3>
              <button 
                onClick={() => setModalOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>

            {/* Product display */}
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center gap-3">
                <div className="h-10 w-10 bg-brand-500/10 text-brand-400 rounded-lg flex items-center justify-center shrink-0">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-snug">{findBoxDetails.productName}</h4>
                  <p className="text-3xs text-slate-400 mt-0.5">SKU: {findBoxDetails.sku}</p>
                </div>
              </div>

              {/* Locator specifications */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-500 block uppercase">Warehouse Zone</span>
                  <span className="text-xs font-bold text-brand-400 block mt-1">
                    {findBoxDetails.warehouseLocation?.zone || 'Zone A'}
                  </span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-500 block uppercase">Rack Number</span>
                  <span className="text-xs font-bold text-brand-400 block mt-1">
                    {findBoxDetails.warehouseLocation?.rack || 'Rack 1'}
                  </span>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-500 block uppercase">Shelf Row</span>
                  <span className="text-xs font-bold text-brand-400 block mt-1">
                    {findBoxDetails.warehouseLocation?.shelf || 'Shelf 1'}
                  </span>
                </div>
              </div>

              {/* Quantity indicator */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-400">Inventory Available:</span>
                <span className="text-emerald-400 font-bold">{findBoxDetails.inventoryQuantity} Units</span>
              </div>
            </div>

            <button
              onClick={() => setModalOpen(false)}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 rounded-xl text-xs transition-smooth"
            >
              Okay, I Got It
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default WorkerGuidedLoadingPage;
