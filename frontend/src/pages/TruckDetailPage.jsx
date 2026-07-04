import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTruckById } from '../services/truckService.js';
import {
  ChevronLeft,
  Truck,
  User,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  Maximize,
  ArrowRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

const TruckDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [truck, setTruck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await getTruckById(id);
        if (res.success) {
          setTruck(res.data);
        }
      } catch (e) {
        setError(e || 'Failed to fetch truck specifications.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-brand-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !truck) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 border border-rose-100 flex flex-col items-center justify-center gap-4 text-center max-w-lg mx-auto mt-12">
        <AlertTriangle className="h-10 w-10 text-rose-500" />
        <div>
          <h3 className="text-lg font-bold text-rose-900 font-display">Truck Not Found</h3>
          <p className="text-sm font-medium text-rose-700 mt-1">{error || 'The requested truck record does not exist.'}</p>
        </div>
        <button
          onClick={() => navigate('/trucks')}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-smooth"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Truck List
        </button>
      </div>
    );
  }

  // Calculate volume in cubic meters
  const calculateVolume = (dim) => {
    if (!dim) return 0;
    return (dim.length * dim.width * dim.height).toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb Nav */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/trucks')}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-smooth"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Fleet List
        </button>
        <span className="text-xs font-bold text-slate-400 font-display uppercase tracking-wider bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
          ID: {truck._id}
        </span>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Spec Sheet */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Truck Overview Banner */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row gap-5 items-start sm:items-center">
            {/* Truck Visual Icon */}
            <div className="p-4 bg-brand-50 text-brand-600 rounded-2xl shadow-inner shrink-0">
              <Truck className="h-10 w-10" />
            </div>
            {/* Details */}
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900 font-display">
                  {truck.truckName}
                </h1>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold select-none ${
                    truck.status === 'Available'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : truck.status === 'In Transit'
                      ? 'bg-blue-50 text-blue-700 border border-blue-100'
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}
                >
                  {truck.status}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-400">
                Number: <span className="text-slate-800">{truck.truckNumber}</span> | Type: <span className="text-slate-800">{truck.truckType}</span>
              </p>
            </div>
          </div>

          {/* Technical Specifications Section */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-800 font-display border-b border-slate-100 pb-3">
              Technical Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Capacity Specs */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Weight & Capacities
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Capacity</span>
                    <span className="text-base font-bold text-slate-800 mt-1 block">
                      {truck.capacity?.toLocaleString()} kg
                    </span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Max Weight Limit</span>
                    <span className="text-base font-bold text-slate-800 mt-1 block">
                      {truck.maximumWeight?.toLocaleString()} kg
                    </span>
                  </div>
                </div>
              </div>

              {/* Volume Specs */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Cargo Volumes
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Interior Vol.</span>
                    <span className="text-base font-bold text-slate-800 mt-1 block">
                      {calculateVolume(truck.interiorDimensions)} m³
                    </span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Exterior Vol.</span>
                    <span className="text-base font-bold text-slate-800 mt-1 block">
                      {calculateVolume(truck.exteriorDimensions)} m³
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dimension details */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Dimensions Breakdown (L × W × H)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Interior */}
                <div className="border border-slate-200/60 rounded-xl p-4 space-y-3">
                  <span className="text-xs font-semibold text-slate-600 block">Interior Bay</span>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-50 p-2 rounded-lg">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Length</span>
                      <span className="text-sm font-bold text-slate-800">{truck.interiorDimensions?.length}m</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Width</span>
                      <span className="text-sm font-bold text-slate-800">{truck.interiorDimensions?.width}m</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Height</span>
                      <span className="text-sm font-bold text-slate-800">{truck.interiorDimensions?.height}m</span>
                    </div>
                  </div>
                </div>
                {/* Exterior */}
                <div className="border border-slate-200/60 rounded-xl p-4 space-y-3">
                  <span className="text-xs font-semibold text-slate-600 block">Exterior Profile</span>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-slate-50 p-2 rounded-lg">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Length</span>
                      <span className="text-sm font-bold text-slate-800">{truck.exteriorDimensions?.length}m</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Width</span>
                      <span className="text-sm font-bold text-slate-800">{truck.exteriorDimensions?.width}m</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-lg">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Height</span>
                      <span className="text-sm font-bold text-slate-800">{truck.exteriorDimensions?.height}m</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Driver & Placement Placeholder */}
        <div className="space-y-6">
          {/* Driver Information Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 font-display flex items-center gap-2">
              <User className="h-4 w-4 text-brand-600" />
              Assigned Crew
            </h3>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-500">
                {truck.driverName?.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="space-y-0.5">
                <span className="block text-sm font-semibold text-slate-800">{truck.driverName}</span>
                <span className="block text-xs font-medium text-slate-400">Driver License: {truck.licenseNumber}</span>
              </div>
            </div>
          </div>

          {/* Premium CSS 3D Box Diagram Placeholder */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800 font-display flex items-center gap-2">
                <Maximize className="h-4 w-4 text-brand-600" />
                Bay Volume Map
              </h3>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                3D Ready
              </span>
            </div>

            {/* Visual Box Container */}
            <div className="h-32 bg-slate-900 rounded-xl flex items-center justify-center relative overflow-hidden group shadow-inner">
              {/* Decorative wireframe box */}
              <div className="absolute border border-slate-700/60 w-24 h-16 transform -skew-y-12 rotate-12 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <span className="text-[8px] font-semibold text-slate-500">L: {truck.interiorDimensions?.length}m</span>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 to-transparent"></div>
              <span className="text-[10px] font-semibold text-slate-400 mt-20 z-10 select-none">
                Interior Payload Space Diagram
              </span>
            </div>
          </div>

          {/* Shipment Assignment Section Placeholder */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 font-display flex items-center gap-2">
              <Layers className="h-4 w-4 text-brand-600" />
              Active Assignments
            </h3>

            {/* Placement List */}
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center py-6 gap-2">
                <Sparkles className="h-6 w-6 text-brand-500 animate-pulse" />
                <div>
                  <span className="block text-xs font-semibold text-slate-700">No active shipments</span>
                  <span className="block text-[10px] text-slate-400 font-medium mt-0.5">Use the 3D Loading Plan engine to allocate inventory.</span>
                </div>
                <button
                  disabled
                  className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-lg select-none cursor-not-allowed"
                >
                  Create Assignment
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TruckDetailPage;
