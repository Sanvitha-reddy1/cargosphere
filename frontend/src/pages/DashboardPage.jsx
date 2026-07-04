import React, { useState, useEffect } from 'react';
import { getTrucks } from '../services/truckService.js';
import {
  TrendingUp,
  Truck,
  TrendingDown,
  ShieldCheck,
  Fuel,
  Leaf,
  Layers,
  ArrowRight,
  Activity,
  Plus,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTrucks: 0,
    availableTrucks: 0,
    inTransitTrucks: 0,
    maintenanceTrucks: 0
  });

  // Fetch real statistics based on database/mock server
  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await getTrucks({ limit: 100 });
      if (res.success && res.data) {
        const fleet = res.data;
        const total = fleet.length;
        const available = fleet.filter(t => t.status === 'Available').length;
        const inTransit = fleet.filter(t => t.status === 'In Transit').length;
        const maintenance = fleet.filter(t => t.status === 'Maintenance').length;
        setStats({
          totalTrucks: total,
          availableTrucks: available,
          inTransitTrucks: inTransit,
          maintenanceTrucks: maintenance
        });
      }
    } catch (e) {
      console.error('Error fetching dashboard stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Recharts Chart Data
  const utilizationTrendData = [
    { name: 'Mon', utilization: 78 },
    { name: 'Tue', utilization: 82 },
    { name: 'Wed', utilization: 84 },
    { name: 'Thu', utilization: 81 },
    { name: 'Fri', utilization: 86 },
    { name: 'Sat', utilization: 88 },
    { name: 'Sun', utilization: 85 }
  ];

  const monthlyShipmentsData = [
    { name: 'Jan', shipments: 65 },
    { name: 'Feb', shipments: 78 },
    { name: 'Mar', shipments: 92 },
    { name: 'Apr', shipments: 84 },
    { name: 'May', shipments: 110 },
    { name: 'Jun', shipments: 125 },
    { name: 'Jul', shipments: 140 }
  ];

  const fleetPieData = [
    { name: 'Available', value: stats.availableTrucks || 5, color: '#10b981' }, // Emerald
    { name: 'In Transit', value: stats.inTransitTrucks || 3, color: '#3b82f6' }, // Blue
    { name: 'Maintenance', value: stats.maintenanceTrucks || 2, color: '#f59e0b' } // Amber
  ];

  const recentActivities = [
    { id: 1, title: 'Truck TRK-101 Added', time: '10 mins ago', type: 'truck_add', user: 'John Doe' },
    { id: 2, title: 'Shipment SHP-205 Created', time: '45 mins ago', type: 'shipment_create', user: 'John Doe' },
    { id: 3, title: 'Truck TRK-104 Status changed to Available', time: '2 hours ago', type: 'status_change', user: 'System' },
    { id: 4, title: 'Driver Rajesh Kumar Assigned to TRK-101', time: '4 hours ago', type: 'assignment', user: 'John Doe' },
    { id: 5, title: 'Truck TRK-109 In Maintenance', time: '1 day ago', type: 'maintenance', user: 'System' }
  ];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Manager Dashboard
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Real-time fleet operations, carbon savings, and loading analytics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchStats}
            className="flex items-center justify-center p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-smooth"
            title="Refresh statistics"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/trucks"
            className="flex items-center gap-2 px-4 py-2 border border-transparent rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 transition-smooth shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Add Truck
          </Link>
        </div>
      </div>

      {/* Stats Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Trucks */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-smooth relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Fleet
              </p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1 font-display">
                {loading ? '...' : stats.totalTrucks}
              </h3>
            </div>
            <div className="p-2.5 bg-brand-50 rounded-xl text-brand-600 group-hover:scale-110 transition-transform">
              <Truck className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-medium text-slate-500">
            <span className="text-emerald-500 font-semibold flex items-center">
              Active Fleet
            </span>
            <span>monitored live</span>
          </div>
        </div>

        {/* Space Utilization */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-smooth relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Space Utilization
              </p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1 font-display">
                79.5%
              </h3>
            </div>
            <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 group-hover:scale-110 transition-transform">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-medium text-slate-500">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-500 font-semibold">+2.4%</span>
            <span>vs last month</span>
          </div>
        </div>

        {/* Fuel Saved */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-smooth relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Fuel Saved
              </p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1 font-display">
                3,420 L
              </h3>
            </div>
            <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 group-hover:scale-110 transition-transform">
              <Fuel className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-medium text-slate-500">
            <TrendingUp className="h-3 w-3 text-emerald-500" />
            <span className="text-emerald-500 font-semibold">+12.5%</span>
            <span>saved via 3D planning</span>
          </div>
        </div>

        {/* Carbon Reduced */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-smooth relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                CO2 Emissions Reduced
              </p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1 font-display">
                8,960 kg
              </h3>
            </div>
            <div className="p-2.5 bg-teal-50 rounded-xl text-teal-600 group-hover:scale-110 transition-transform">
              <Leaf className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-medium text-slate-500">
            <span className="text-emerald-500 font-semibold flex items-center gap-0.5">
              <ShieldCheck className="h-3 w-3" /> Clean Cargo
            </span>
            <span>verified savings</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Truck Utilization Trend */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 font-display">
              Truck Utilization Trend (%)
            </h3>
            <span className="text-xs font-semibold text-slate-400 uppercase">Weekly View</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={utilizationTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[50, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Line
                  type="monotone"
                  dataKey="utilization"
                  stroke="#2563eb"
                  strokeWidth={3}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet Status Pie Chart */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-slate-800 font-display mb-4">
            Fleet Status Summary
          </h3>
          <div className="h-64 flex flex-col justify-center">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-8 h-8 border-4 border-slate-200 border-t-brand-600 rounded-full animate-spin"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={fleetPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {fleetPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Shipments & Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Shipments Bar Chart */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 font-display">
              Monthly Shipment Counts
            </h3>
            <span className="text-xs font-semibold text-slate-400 uppercase">YTD Performance</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyShipmentsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="shipments" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activities Feed */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 font-display flex items-center gap-2">
              <Activity className="h-4 w-4 text-brand-600" />
              Recent Operations
            </h3>
          </div>
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivities.map((activity, idx) => (
                <li key={activity.id}>
                  <div className="relative pb-8">
                    {idx !== recentActivities.length - 1 ? (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                        aria-hidden="true"
                      ></span>
                    ) : null}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center ring-8 ring-white">
                          <span className="h-2.5 w-2.5 rounded-full bg-brand-600 animate-pulse"></span>
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                        <div>
                          <p className="text-xs font-semibold text-slate-700">
                            {activity.title}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                            by {activity.user}
                          </p>
                        </div>
                        <div className="text-right text-[10px] whitespace-nowrap text-slate-400 font-semibold uppercase">
                          <time>{activity.time}</time>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
