import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getAssignedShipments, startSession } from '../services/loadingSessionService.js';
import {
  LogOut,
  Package,
  ClipboardList,
  CheckCircle2,
  Play,
  ArrowRight,
  TrendingUp,
  Clock,
  MapPin,
  Truck,
  Loader2,
  AlertCircle
} from 'lucide-react';

const WorkerDashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startingId, setStartingId] = useState(null);

  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const data = await getAssignedShipments();
      if (data.success) {
        setShipments(data.shipments || []);
      }
    } catch (err) {
      setError(err || 'Failed to fetch assigned shipments');
    } finally {
      setLoading(false);
    }
  };

  const handleStartLoading = async (shipmentId) => {
    try {
      setStartingId(shipmentId);
      const data = await startSession(shipmentId);
      if (data.success) {
        navigate(`/worker/loading/${shipmentId}`);
      }
    } catch (err) {
      setError(err || 'Failed to initialize loading session');
    } finally {
      setStartingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Calculate statistics
  const totalAssigned = shipments.length;
  const inProgress = shipments.filter(s => s.status === 'Loading Started').length;
  const completed = shipments.filter(s => s.status === 'Loading Completed').length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Header Bar */}
      <header className="h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold font-display text-lg shadow-md shadow-brand-600/30">
            C
          </div>
          <span className="text-white font-bold font-display text-lg tracking-wider">
            CargoSphere <span className="text-xs font-semibold text-brand-400 bg-brand-950/80 border border-brand-800/80 px-2 py-0.5 rounded-full ml-1.5 uppercase">Worker Portal</span>
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-800 text-sm font-semibold text-slate-400 hover:bg-rose-950/20 hover:text-rose-400 hover:border-rose-900/30 transition-all duration-300"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-5xl mx-auto w-full flex flex-col gap-6 animate-slide-up">
        
        {/* Profile Card Banner */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row gap-5 items-start sm:items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 bg-brand-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="h-12 w-12 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-lg shadow-md ring-4 ring-brand-950">
            {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'W'}
          </div>
          <div className="space-y-1 flex-1 z-10">
            <h1 className="text-xl font-bold text-white font-display">
              Welcome back, {user?.name || 'Operator'}!
            </h1>
            <p className="text-sm font-medium text-slate-400">
              Terminal: <span className="text-slate-300 font-semibold">{user?.email || 'operator@cargosphere.com'}</span> | Role: <span className="text-brand-400 font-semibold uppercase tracking-wider text-xs">Warehouse Loader</span>
            </p>
          </div>
          <div className="flex gap-2 sm:self-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Scanner Connected
            </span>
          </div>
        </div>

        {/* Operator Status Trackers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-950 border border-slate-800/60 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700/50 transition-all duration-300">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Assigned Shipments</span>
            <span className="text-3xl font-extrabold text-white font-display block mt-2">{totalAssigned}</span>
            <div className="absolute right-4 bottom-4 text-slate-800">
              <ClipboardList className="h-10 w-10 opacity-20" />
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800/60 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700/50 transition-all duration-300">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">In Progress</span>
            <span className="text-3xl font-extrabold text-brand-400 font-display block mt-2">{inProgress}</span>
            <div className="absolute right-4 bottom-4 text-brand-900">
              <Clock className="h-10 w-10 opacity-20" />
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800/60 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-slate-700/50 transition-all duration-300">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Completed Today</span>
            <span className="text-3xl font-extrabold text-emerald-400 font-display block mt-2">{completed}</span>
            <div className="absolute right-4 bottom-4 text-emerald-950">
              <CheckCircle2 className="h-10 w-10 opacity-20" />
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {/* Assigned Shipments Header */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white font-display tracking-wide">Assigned Loading Shipments</h2>
            <button 
              onClick={fetchShipments}
              className="text-xs font-semibold text-brand-400 hover:text-brand-300 transition-smooth"
            >
              Refresh List
            </button>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-8 w-8 text-brand-500 animate-spin" />
              <span className="text-sm text-slate-400 font-medium">Fetching loading consignments...</span>
            </div>
          ) : shipments.length === 0 ? (
            <div className="bg-slate-950 border border-slate-800/60 rounded-2xl p-12 text-center space-y-4">
              <div className="mx-auto w-14 h-14 bg-slate-900 text-slate-600 rounded-2xl flex items-center justify-center shadow-inner">
                <Package className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-300 font-display">No shipments assigned</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  There are currently no shipments pending loading instructions. Check back later or ask your manager.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shipments.map((shipment) => {
                const totalBoxes = shipment.loadingPlan?.packedItems?.length || 0;
                const progressPercentage = shipment.status === 'Loading Completed' ? 100 : shipment.status === 'Loading Started' ? 35 : 0; // fallback UI percentage
                
                return (
                  <div 
                    key={shipment._id} 
                    className={`bg-slate-950 border rounded-2xl p-5 shadow-lg flex flex-col gap-4 hover:border-slate-700/60 transition-all duration-300 ${
                      shipment.status === 'Loading Started' ? 'border-brand-500/30' : 'border-slate-800/60'
                    }`}
                  >
                    {/* Top Row: IDs and Status Badge */}
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-slate-500 block uppercase tracking-wider">Shipment ID</span>
                        <span className="text-sm font-bold text-white font-display uppercase">{shipment.shipmentId}</span>
                      </div>
                      <div>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider ${
                          shipment.status === 'Loading Completed'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                            : shipment.status === 'Loading Started'
                            ? 'bg-brand-500/10 text-brand-400 border border-brand-500/10'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/10'
                        }`}>
                          {shipment.status}
                        </span>
                      </div>
                    </div>

                    {/* Middle Details Grid */}
                    <div className="grid grid-cols-2 gap-4 text-slate-400 text-xs border-y border-slate-900 py-3.5">
                      <div className="space-y-1">
                        <span className="flex items-center gap-1.5 text-slate-500 font-medium">
                          <MapPin className="h-3.5 w-3.5" />
                          Destination
                        </span>
                        <span className="font-semibold text-slate-200 block truncate">{shipment.destination}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="flex items-center gap-1.5 text-slate-500 font-medium">
                          <Truck className="h-3.5 w-3.5" />
                          Assigned Truck
                        </span>
                        <span className="font-semibold text-slate-200 block">
                          {shipment.truck?.truckNumber || 'TRK-MOCK'}
                        </span>
                      </div>
                    </div>

                    {/* Bottom Progress Metrics */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-500">Loading Progress</span>
                        <span className="text-slate-300">{progressPercentage}% ({Math.round(totalBoxes * (progressPercentage/100))} / {totalBoxes} boxes)</span>
                      </div>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            shipment.status === 'Loading Completed' ? 'bg-emerald-500' : 'bg-brand-500'
                          }`}
                          style={{ width: `${progressPercentage}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Loading details / ETA */}
                    <div className="flex justify-between items-center mt-2 border-t border-slate-900 pt-3">
                      <div className="flex items-center gap-1.5 text-slate-500 text-2xs font-semibold">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>EST. COMPLETION: {totalBoxes * 2} MINS</span>
                      </div>

                      {shipment.status === 'Loading Completed' ? (
                        <button
                          disabled
                          className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold bg-emerald-500/10 px-3.5 py-1.5 rounded-lg border border-emerald-500/10"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Ready for Transit
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStartLoading(shipment._id)}
                          disabled={startingId === shipment._id}
                          className="flex items-center gap-1.5 text-white bg-brand-600 hover:bg-brand-700 disabled:bg-brand-800 text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-brand-600/10 hover:shadow-brand-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                        >
                          {startingId === shipment._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : shipment.status === 'Loading Started' ? (
                            <>
                              Resume Loading
                              <ArrowRight className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Start Loading
                              <Play className="h-3.5 w-3.5 fill-current" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default WorkerDashboardPage;
