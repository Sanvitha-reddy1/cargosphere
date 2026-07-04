import React, { useState, useEffect } from 'react';
import { getAssignedShipments, getHistoryLogs } from '../services/loadingSessionService.js';
import {
  Activity,
  User,
  Clock,
  Package,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Bell,
  Layers,
  TrendingUp,
  Loader2
} from 'lucide-react';

const ManagerLiveTrackingPage = () => {
  const [shipments, setShipments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchTrackingData();
    
    // Auto-poll every 6 seconds to simulate live real-time sockets
    const interval = setInterval(() => {
      fetchTrackingData(false);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const fetchTrackingData = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      const [shipmentsRes, logsRes] = await Promise.all([
        getAssignedShipments(),
        getHistoryLogs()
      ]);

      if (shipmentsRes.success) {
        setShipments(shipmentsRes.shipments || []);
      }
      if (logsRes.success) {
        setLogs(logsRes.logs || []);
        // Generate notifications based on recent logs to show the managers
        generateNotifications(logsRes.logs || []);
      }
    } catch (err) {
      console.error('Error fetching live tracking data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateNotifications = (logsList) => {
    // Take the 5 most recent logs and make them notifications
    const recent = logsList.slice(0, 5).map((log, idx) => {
      let type = 'info';
      if (log.action === 'Scan Rejected') type = 'warning';
      if (log.action === 'Loading Completed') type = 'success';
      return {
        id: idx,
        title: log.action,
        message: log.message,
        timestamp: new Date(log.timestamp).toLocaleTimeString()
      };
    });
    setNotifications(recent);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Loading Completed':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Loading Started':
        return 'bg-brand-500/10 text-brand-400 border border-brand-500/20';
      default:
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    }
  };

  const activeSessions = shipments.filter(s => s.status === 'Loading Started');
  const finishedSessions = shipments.filter(s => s.status === 'Loading Completed');

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-display flex items-center gap-2">
            <Activity className="h-6 w-6 text-brand-600 animate-pulse" />
            Live Loading Tracking
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Monitor real-time warehouse loading states, scan verification logs, and live progress updates.
          </p>
        </div>

        <button
          onClick={() => fetchTrackingData(true)}
          disabled={loading || refreshing}
          className="flex items-center gap-2 border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs py-2 px-3.5 rounded-xl shadow-sm transition-smooth"
        >
          {refreshing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          {refreshing ? 'Refreshing...' : 'Refresh Live'}
        </button>
      </div>

      {loading ? (
        <div className="h-[400px] bg-white border border-slate-200/80 rounded-2xl animate-pulse flex items-center justify-center text-slate-400 font-medium">
          Loading live telemetry dashboard...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Active and Completed Sessions */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Active Workers Panel */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse"></span>
                Active Loading Sessions ({activeSessions.length})
              </h2>

              {activeSessions.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm font-medium border border-dashed border-slate-200 rounded-xl">
                  No active loading sessions currently. Ask workers to start packing from their dashboard.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeSessions.map((session) => {
                    const total = session.loadingPlan?.packedItems?.length || 0;
                    // For mock simulation, retrieve loaded counts if active
                    const pct = 35; // default simulated progress
                    const loadedCount = Math.round(total * (pct / 100));

                    return (
                      <div key={session._id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-800 uppercase">{session.shipmentId}</span>
                            <span className="text-3xs font-extrabold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">
                              {session.truck?.truckNumber}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 font-medium block">
                            Destination: <span className="text-slate-600 font-semibold">{session.destination}</span>
                          </span>
                          <span className="text-xs text-brand-600 font-bold flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            Operator: {session.driverName || 'James Smith'}
                          </span>
                        </div>

                        {/* Progress Bar & ETA */}
                        <div className="w-full sm:w-48 space-y-2">
                          <div className="flex justify-between text-2xs font-bold text-slate-500">
                            <span>Progress: {pct}%</span>
                            <span>{loadedCount}/{total} boxes</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-brand-500 h-full rounded-full" style={{ width: `${pct}%` }}></div>
                          </div>
                          <span className="text-3xs text-slate-400 block text-right font-semibold">
                            ETA: {total * 2} minutes remaining
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Completed Sessions Panel */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                Completed Sessions ({finishedSessions.length})
              </h2>

              {finishedSessions.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm font-medium border border-dashed border-slate-200 rounded-xl">
                  No shipments loaded yet today.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {finishedSessions.map((session) => (
                    <div key={session._id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-800 uppercase block">{session.shipmentId}</span>
                        <span className="text-3xs text-slate-400 font-semibold block">{session.destination}</span>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-3xs font-extrabold px-2.5 py-1 rounded-full uppercase">
                        Fully Loaded
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Sidebar Notifications & Master Logs */}
          <div className="space-y-6">
            
            {/* Live Alerts Panel */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Bell className="h-4.5 w-4.5 text-slate-500" />
                Live Notification Badges
              </h2>
              
              <div className="space-y-3">
                {notifications.length === 0 ? (
                  <span className="text-xs text-slate-400 font-medium block text-center py-4">No recent events.</span>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3 rounded-xl border text-xs font-medium flex gap-2.5 items-start ${
                        notif.title === 'Scan Rejected'
                          ? 'bg-rose-50 border-rose-100 text-rose-800'
                          : notif.title === 'Loading Completed'
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                          : 'bg-slate-50 border-slate-100 text-slate-700'
                      }`}
                    >
                      {notif.title === 'Scan Rejected' ? (
                        <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                      ) : notif.title === 'Loading Completed' ? (
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Activity className="h-4 w-4 text-brand-500 shrink-0 mt-0.5" />
                      )}
                      
                      <div className="space-y-0.5 flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold uppercase text-2xs">{notif.title}</span>
                          <span className="text-3xs text-slate-400 font-semibold">{notif.timestamp}</span>
                        </div>
                        <p className="text-3xs leading-relaxed text-slate-500">{notif.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Master Scan Logs */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Layers className="h-4.5 w-4.5 text-slate-500" />
                History Log Feed
              </h2>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {logs.length === 0 ? (
                  <span className="text-xs text-slate-400 font-medium block text-center py-8">No historical actions logged yet.</span>
                ) : (
                  logs.map((log, idx) => (
                    <div key={idx} className="p-3 border border-slate-100 rounded-xl space-y-1.5 hover:bg-slate-50 transition-smooth">
                      <div className="flex justify-between items-center text-3xs font-bold text-slate-400">
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span className={log.status === 'Success' ? 'text-emerald-500' : 'text-rose-500'}>
                          {log.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700">{log.message}</p>
                      <div className="flex justify-between items-center text-3xs font-semibold text-slate-400">
                        <span>Worker: {log.workerName}</span>
                        <span className="uppercase">Shipment: {log.shipmentId}</span>
                      </div>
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

export default ManagerLiveTrackingPage;
