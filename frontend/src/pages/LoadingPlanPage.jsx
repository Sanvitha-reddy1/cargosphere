import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Truck,
  Layers,
  AlertTriangle,
  Play,
  ArrowRight,
  TrendingUp,
  Package,
  Calendar,
  CheckCircle,
  HelpCircle,
  Activity
} from 'lucide-react';
import CargoVisualizer3D from '../components/CargoVisualizer3D.jsx';
import { getShipments, getShipmentById, generateLoadingPlan } from '../services/shipmentService.js';

const LoadingPlanPage = () => {
  const [searchParams] = useSearchParams();
  const shipmentIdParam = searchParams.get('id');

  // Page Data State
  const [shipments, setShipments] = useState([]);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch all shipments for selector
  const fetchShipmentList = async () => {
    try {
      const res = await getShipments();
      if (res && res.shipments) {
        setShipments(res.shipments);
        // If query param is present, auto-select it
        if (shipmentIdParam) {
          const found = res.shipments.find(s => s._id === shipmentIdParam);
          if (found) {
            setSelectedShipment(found);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching shipments:', err);
    }
  };

  useEffect(() => {
    fetchShipmentList();
    setLoading(false);
  }, [shipmentIdParam]);

  const handleSelectShipment = async (id) => {
    if (!id) {
      setSelectedShipment(null);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await getShipmentById(id);
      if (res.success) {
        setSelectedShipment(res.shipment);
      }
    } catch (err) {
      setError(err || 'Failed to retrieve shipment details.');
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerLoadingPlan = async () => {
    if (!selectedShipment) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await generateLoadingPlan(selectedShipment._id);
      if (res.success) {
        setSuccess('3D Bin Packing loading plan computed successfully!');
        setSelectedShipment(res.shipment);
        // Refresh selector list to sync status
        fetchShipmentList();
      }
    } catch (err) {
      setError(err || 'Failed to compute loading plan.');
    } finally {
      setActionLoading(false);
    }
  };

  const getPercentageColor = (pct) => {
    if (pct > 85) return 'bg-emerald-500';
    if (pct > 50) return 'bg-brand-500';
    return 'bg-amber-500';
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Block */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-brand-600 animate-pulse" />
            AI 3D Loading Plan
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Simulate 3D packing structures, optimize truck volume, and structure sequential loading timelines.
          </p>
        </div>

        {/* Dropdown Selector */}
        <div className="relative">
          <select
            value={selectedShipment ? selectedShipment._id : ''}
            onChange={(e) => handleSelectShipment(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-4 pr-10 text-sm font-bold text-slate-700 focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth cursor-pointer appearance-none"
          >
            <option value="">Select a Shipment...</option>
            {shipments.map((ship) => (
              <option key={ship._id} value={ship._id}>
                {ship.shipmentId} - {ship.customerName} ({ship.status})
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
            <Truck className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Warnings & Success banners */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="h-[400px] bg-white border border-slate-200/80 rounded-2xl animate-pulse flex items-center justify-center text-slate-400 font-medium">
          Loading shipment details and spatial models...
        </div>
      ) : !selectedShipment ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400 font-semibold max-w-xl mx-auto shadow-sm space-y-4">
          <Layers className="h-16 w-16 mx-auto text-brand-200 shrink-0" />
          <div>
            <h3 className="text-slate-700 text-lg font-bold">No Consignment Selected</h3>
            <p className="text-slate-400 text-xs font-medium max-w-xs mx-auto mt-1">
              Select an active shipment from the top right selector to configure and simulate packing structures.
            </p>
          </div>
        </div>
      ) : !selectedShipment.products || selectedShipment.products.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400 font-semibold max-w-xl mx-auto shadow-sm space-y-4">
          <AlertTriangle className="h-16 w-16 mx-auto text-rose-450 shrink-0" />
          <div>
            <h3 className="text-slate-700 text-lg font-bold">No Products Available</h3>
            <p className="text-slate-400 text-xs font-medium max-w-xs mx-auto mt-1">
              No products available for loading. Please add products to this shipment in Shipment Management first.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main 3D Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Visualizer Frame */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                    <Truck className="h-4.5 w-4.5 text-brand-600" />
                    Truck Body: {selectedShipment.truck?.truckName} ({selectedShipment.truck?.truckNumber})
                  </h3>
                  <span className="text-xs text-slate-400 font-semibold">
                    Interior: {selectedShipment.truck?.interiorDimensions.length}m (L) × {selectedShipment.truck?.interiorDimensions.width}m (W) × {selectedShipment.truck?.interiorDimensions.height}m (H)
                  </span>
                </div>

                {selectedShipment.loadingPlan?.packedItems?.length > 0 ? (
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Plan Active
                  </span>
                ) : (
                  <button
                    disabled={actionLoading}
                    onClick={handleTriggerLoadingPlan}
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2 px-3.5 rounded-xl shadow-md transition-smooth disabled:opacity-50"
                  >
                    {actionLoading ? 'Computing...' : 'Generate 3D Loading Plan'}
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  </button>
                )}
              </div>

              {/* ThreeJS Container */}
              <CargoVisualizer3D
                packedItems={selectedShipment.loadingPlan?.packedItems || []}
                truckDimensions={selectedShipment.truck?.interiorDimensions}
              />
            </div>

            {/* Cargo Items Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <Package className="h-4.5 w-4.5 text-brand-600" />
                Consignment Cargo Items (Dimensions & Constraints)
              </h3>
              <div className="border border-slate-100 rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs font-semibold text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                    <tr>
                      <th className="px-4 py-3">Product Name</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Dimensions (L×W×H)</th>
                      <th className="px-4 py-3">Unit Weight</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Fragile</th>
                      <th className="px-4 py-3">Stackable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedShipment.products.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3 text-slate-800">{item.product?.productName || 'Deleted Product'}</td>
                        <td className="px-4 py-3 text-slate-500 font-mono">{item.product?.sku || 'N/A'}</td>
                        <td className="px-4 py-3 text-slate-500">
                          {item.product?.dimensions ? (
                            `${item.product.dimensions.length}m × ${item.product.dimensions.width}m × ${item.product.dimensions.height}m`
                          ) : (
                            'N/A'
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-500">{item.product?.weight || 0} kg</td>
                        <td className="px-4 py-3 text-slate-800">{item.quantity} units</td>
                        <td className="px-4 py-3">
                          {item.product?.fragile ? (
                            <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded text-[10px] font-bold">Yes</span>
                          ) : (
                            <span className="text-slate-500 bg-slate-50 px-2 py-0.5 rounded text-[10px]">No</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {item.product?.stackable ? (
                            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold">Yes</span>
                          ) : (
                            <span className="text-slate-500 bg-slate-50 px-2 py-0.5 rounded text-[10px]">No</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Loading Timeline Checklist */}
            {selectedShipment.loadingPlan?.suggestedSequence?.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
                  <Activity className="h-4.5 w-4.5 text-brand-600" />
                  Suggested Loading Sequence
                </h3>

                <div className="relative border-l-2 border-slate-100 ml-4 pl-6 space-y-6 text-sm font-semibold">
                  {selectedShipment.loadingPlan.suggestedSequence.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-0 bg-brand-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border border-white shadow-sm">
                        {step.step}
                      </span>
                      <div className="space-y-1">
                        <h4 className="text-slate-800 font-extrabold">{step.action}</h4>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {step.packages.map((pkg, pIdx) => (
                            <span key={pIdx} className="bg-slate-50 border border-slate-200/50 rounded px-2 py-0.5 text-[10px] font-mono text-slate-500">
                              {pkg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Statistics Column */}
          <div className="space-y-6">
            {/* Cargo Analytics */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
              <h3 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center justify-between">
                <span>Consignment Utilization</span>
                <TrendingUp className="h-4.5 w-4.5 text-slate-400" />
              </h3>

              {/* Progress bars */}
              <div className="space-y-4">
                {/* Weight Utilization */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                    <span>Weight Utilization</span>
                    <span className="text-slate-800">
                      {selectedShipment.loadingPlan?.truckUtilization || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden shadow-inner">
                    <div
                      className={`h-full transition-smooth ${getPercentageColor(
                        selectedShipment.loadingPlan?.truckUtilization || 0
                      )}`}
                      style={{ width: `${selectedShipment.loadingPlan?.truckUtilization || 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Volume Utilization */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                    <span>Volume Utilization</span>
                    <span className="text-slate-800">
                      {selectedShipment.loadingPlan?.spaceUtilization || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden shadow-inner">
                    <div
                      className={`h-full transition-smooth ${getPercentageColor(
                        selectedShipment.loadingPlan?.spaceUtilization || 0
                      )}`}
                      style={{ width: `${selectedShipment.loadingPlan?.spaceUtilization || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Flat Numbers */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs font-bold text-slate-500">
                <div className="space-y-1">
                  <span className="block text-[9px] uppercase tracking-wider">Loaded weight</span>
                  <span className="text-sm font-extrabold text-slate-800">
                    {selectedShipment.loadingPlan?.totalWeight || 0} kg
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="block text-[9px] uppercase tracking-wider">Remaining Capacity</span>
                  <span className="text-sm font-extrabold text-slate-800">
                    {selectedShipment.loadingPlan?.remainingCapacity || selectedShipment.truck?.capacity || 0} kg
                  </span>
                </div>
                <div className="space-y-1 border-t border-slate-100 pt-2">
                  <span className="block text-[9px] uppercase tracking-wider">Total loaded Boxes</span>
                  <span className="text-sm font-extrabold text-slate-800">
                    {selectedShipment.loadingPlan?.packedItems?.length || 0} units
                  </span>
                </div>
                <div className="space-y-1 border-t border-slate-100 pt-2">
                  <span className="block text-[9px] uppercase tracking-wider">Unused Volume</span>
                  <span className="text-sm font-extrabold text-slate-800">
                    {selectedShipment.loadingPlan?.unusedSpace || 0} m³
                  </span>
                </div>
              </div>

              {/* Time estimates */}
              <div className="border-t border-slate-100 pt-4 grid grid-cols-2 gap-4 text-xs text-slate-500">
                <div>
                  <span className="block text-[9px] font-bold uppercase mb-0.5">Est. loading time</span>
                  <span className="text-slate-800 font-extrabold">
                    {selectedShipment.loadingPlan?.estimatedLoadingTime || 0} mins
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold uppercase mb-0.5">Est. unloading time</span>
                  <span className="text-slate-800 font-extrabold">
                    {selectedShipment.loadingPlan?.estimatedUnloadingTime || 0} mins
                  </span>
                </div>
              </div>
            </div>

            {/* Warnings log */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <AlertTriangle className="h-4.5 w-4.5 text-slate-400" />
                Plan Alert Log
              </h3>

              <div className="space-y-2.5">
                {!selectedShipment.loadingPlan?.warnings ||
                selectedShipment.loadingPlan.warnings.length === 0 ? (
                  <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    <span>No structural warnings detected. Stacking layout is safe.</span>
                  </div>
                ) : (
                  selectedShipment.loadingPlan.warnings.map((warn, idx) => (
                    <div key={idx} className="p-3 bg-amber-50 border border-amber-100 text-amber-800 text-xs font-semibold rounded-xl flex items-start gap-2">
                      <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{warn}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoadingPlanPage;
