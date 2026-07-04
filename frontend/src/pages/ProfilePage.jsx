import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Shield,
  Bell,
  Globe,
  Clock,
  Laptop,
  CheckCircle,
  AlertTriangle,
  LogOut,
  Camera,
  Moon,
  Sun,
  Database,
  Cpu,
  Activity
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  
  // Local profile state
  const [profile, setProfile] = useState({
    name: user?.name || user?.username || 'Alex Sterling',
    email: user?.email || 'alex.sterling@cargosphere.com',
    phone: '+1 (555) 019-2834',
    employeeId: 'CS-8842',
    designation: user?.role === 'worker' ? 'Warehouse Dispatch Operator' : 'Logistics Operations Director',
    role: user?.role || 'Manager',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256'
  });

  // Form states
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...profile });
  const [pwdForm, setPwdForm] = useState({ current: '', new: '', confirm: '' });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Preference Settings
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('English');
  const [sessionTimeout, setSessionTimeout] = useState('30m');
  const [twoFactor, setTwoFactor] = useState(true);
  
  const [notifications, setNotifications] = useState({
    shipmentAlerts: true,
    loadingLogs: true,
    analyticsWeekly: false,
    emailNotifications: true,
    systemNotifications: true,
    pushNotifications: false
  });

  // Mock login sessions
  const [sessions, setSessions] = useState([
    { id: 1, device: 'Google Chrome (Windows 11)', ip: '192.168.1.45', location: 'Chicago, USA', status: 'Current Session' },
    { id: 2, device: 'Safari (Apple iPhone 14)', ip: '72.48.156.12', location: 'Houston, USA', status: 'Active 2 hours ago' },
    { id: 3, device: 'CargoSphere Handheld Scanner v4', ip: '10.0.4.112', location: 'Bay Area Dock 3', status: 'Active 1 day ago' }
  ]);

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    
    if (!formData.name.trim() || !formData.email.trim()) {
      setErrorMsg('Name and email cannot be empty.');
      return;
    }
    
    setProfile({ ...formData });
    setEditMode(false);
    setSuccessMsg('Profile details updated successfully.');
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!pwdForm.current || !pwdForm.new || !pwdForm.confirm) {
      setErrorMsg('All password fields are required.');
      return;
    }
    if (pwdForm.new !== pwdForm.confirm) {
      setErrorMsg('New passwords do not match.');
      return;
    }
    if (pwdForm.new.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setPwdForm({ current: '', new: '', confirm: '' });
    setSuccessMsg('Account password changed successfully.');
  };

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogoutAllDevices = () => {
    if (window.confirm('Are you sure you want to invalidate all other active sessions?')) {
      setSessions(sessions.filter(s => s.id === 1));
      setSuccessMsg('All external sessions terminated.');
    }
  };

  const handleSelectAvatar = () => {
    const urls = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256'
    ];
    const nextIdx = (urls.indexOf(profile.avatar) + 1) % urls.length;
    setProfile(prev => ({ ...prev, avatar: urls[nextIdx] }));
    setFormData(prev => ({ ...prev, avatar: urls[nextIdx] }));
    setSuccessMsg('Avatar changed successfully.');
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">Account Profile & System Settings</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Manage your personal settings, language configurations, notification filters, session durations, and security preferences.
          </p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-sm py-2.5 px-4 rounded-xl border border-rose-100 transition-smooth"
        >
          <LogOut className="h-4.5 w-4.5" />
          Sign Out Account
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 text-sm font-semibold rounded-xl flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Profile Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Avatar & Basic Details */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center relative">
            <div className="relative group cursor-pointer" onClick={handleSelectAvatar}>
              <img
                src={profile.avatar}
                alt="Profile Avatar"
                className="w-28 h-28 rounded-full border-4 border-slate-100 object-cover shadow-sm group-hover:opacity-85 transition-smooth"
              />
              <div className="absolute bottom-0 right-0 p-2 bg-brand-600 rounded-full text-white shadow-md border-2 border-white group-hover:scale-105 transition-transform">
                <Camera className="h-4 w-4" />
              </div>
            </div>
            
            <h2 className="text-lg font-bold text-slate-800 font-display mt-4">{profile.name}</h2>
            <span className="text-xs font-semibold text-brand-600 bg-brand-50 border border-brand-100 px-3 py-1 rounded-full mt-1.5 uppercase">
              {profile.designation}
            </span>

            <div className="w-full border-t border-slate-100 mt-6 pt-5 space-y-3.5 text-left text-xs font-semibold text-slate-650">
              <div className="flex items-center gap-2.5">
                <User className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Employee ID</span>
                  <span className="text-slate-700">{profile.employeeId}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Email Address</span>
                  <span className="text-slate-700">{profile.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Telephone Link</span>
                  <span className="text-slate-700">{profile.phone}</span>
                </div>
              </div>
            </div>
          </div>

          {/* System Environment Monitor Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Cpu className="h-4.5 w-4.5 text-slate-500" />
              System Status Panel
            </h3>

            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <Database className="h-4.5 w-4.5 text-slate-400" />
                  Database
                </span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  CONNECTED
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <Activity className="h-4.5 w-4.5 text-slate-400" />
                  API Server Status
                </span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border border-emerald-100">
                  ONLINE
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 flex-nowrap">
                  <Clock className="h-4.5 w-4.5 text-slate-400" />
                  Server Latency
                </span>
                <span className="text-slate-750 font-bold font-mono">14ms</span>
              </div>

              {/* Progress Bar Storage */}
              <div className="space-y-1.5 border-t border-slate-100 pt-3">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>STORAGE ALLOCATION</span>
                  <span className="font-bold text-slate-600">42.5 MB / 512 MB (8%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-brand-650 h-full rounded-full w-[8%]"></div>
                </div>
              </div>

              <div className="flex justify-between text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-3">
                <span>PLATFORM RUNTIME</span>
                <span>v2.4.0 (PROD RELEASE)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center/Right Column: Forms & Settings Toggles */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Edit Profile Details */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <User className="h-4.5 w-4.5 text-slate-500" />
                Personal Profile Details
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditMode(!editMode);
                  setFormData({ ...profile });
                }}
                className="text-xs font-bold text-brand-600 hover:text-brand-700"
              >
                {editMode ? 'Cancel Edit' : 'Edit Details'}
              </button>
            </div>

            {editMode ? (
              <form onSubmit={handleProfileUpdate} className="space-y-4 text-xs font-semibold">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Designation Title</label>
                    <input
                      type="text"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Email address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Telephone contact</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs py-2 px-4 rounded-xl shadow-md transition-smooth"
                  >
                    Save Profiles Details
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600">
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase">Full Name</span>
                  <span className="text-slate-800 text-sm mt-0.5 block">{profile.name}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase">Job Designation</span>
                  <span className="text-slate-800 text-sm mt-0.5 block">{profile.designation}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase">Contact Email</span>
                  <span className="text-slate-800 mt-0.5 block">{profile.email}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase">Mobile Phone Link</span>
                  <span className="text-slate-800 mt-0.5 block">{profile.phone}</span>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: UI Preferences */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Globe className="h-4.5 w-4.5 text-slate-500" />
              UI Workspace Preferences & Controls
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs font-semibold text-slate-650">
              {/* Light/Dark Toggle */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">App Theme</span>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-xl w-full text-slate-700 justify-center transition-smooth"
                >
                  {darkMode ? (
                    <>
                      <Moon className="h-4 w-4 text-brand-600" />
                      Dark Mode active
                    </>
                  ) : (
                    <>
                      <Sun className="h-4 w-4 text-amber-500" />
                      Light Mode active
                    </>
                  )}
                </button>
              </div>

              {/* Language Selection */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Default Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 w-full text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="English">English (US)</option>
                  <option value="Spanish">Español (ES)</option>
                  <option value="French">Français (FR)</option>
                  <option value="German">Deutsch (DE)</option>
                </select>
              </div>

              {/* Auto Logout Timeout */}
              <div className="space-y-2">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Inactivity Timeout</span>
                <select
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 w-full text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="15m">15 Minutes</option>
                  <option value="30m">30 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="4h">4 Hours</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Notification Filters */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Bell className="h-4.5 w-4.5 text-slate-500" />
              Logistics Alert Notification Filters
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs font-semibold text-slate-650">
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.shipmentAlerts}
                    onChange={() => toggleNotification('shipmentAlerts')}
                    className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4 w-4"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Shipment Status Alerts</span>
                    <span className="block text-[10px] text-slate-400 font-medium">Get notifications on dispatched and loaded fleets</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.loadingLogs}
                    onChange={() => toggleNotification('loadingLogs')}
                    className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4 w-4"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Scanner Placement Logs</span>
                    <span className="block text-[10px] text-slate-400 font-medium">Verify worker placement updates in real time</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.analyticsWeekly}
                    onChange={() => toggleNotification('analyticsWeekly')}
                    className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4 w-4"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Weekly Performance Report</span>
                    <span className="block text-[10px] text-slate-400 font-medium">Weekly PDF summaries of fleet efficiency indices</span>
                  </div>
                </label>
              </div>

              <div className="space-y-3 border-l border-slate-100 pl-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.emailNotifications}
                    onChange={() => toggleNotification('emailNotifications')}
                    className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4 w-4"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Trigger Email Alerts</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.systemNotifications}
                    onChange={() => toggleNotification('systemNotifications')}
                    className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4 w-4"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Trigger System Popups</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications.pushNotifications}
                    onChange={() => toggleNotification('pushNotifications')}
                    className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4 w-4"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Trigger Handheld Push Notifications</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Section 4: Security settings */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Shield className="h-4.5 w-4.5 text-slate-500" />
              Account Security & Access Tokens
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold">
              {/* Change Password form */}
              <form onSubmit={handlePasswordUpdate} className="space-y-3.5">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Change Account Password</span>
                
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Current Password</label>
                  <input
                    type="password"
                    value={pwdForm.current}
                    onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">New Secure Password</label>
                  <input
                    type="password"
                    value={pwdForm.new}
                    onChange={(e) => setPwdForm({ ...pwdForm, new: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Confirm Password</label>
                  <input
                    type="password"
                    value={pwdForm.confirm}
                    onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="bg-slate-800 hover:bg-slate-900 text-white font-semibold text-[11px] py-2 px-3.5 rounded-lg shadow transition-smooth"
                  >
                    Change password
                  </button>
                </div>
              </form>

              {/* 2FA and sessions */}
              <div className="space-y-4 border-l border-slate-100 pl-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Multi-Factor Authentication</span>
                  
                  <label className="flex items-center justify-between p-3 border border-slate-100 rounded-xl cursor-pointer hover:bg-slate-50 transition-smooth">
                    <div className="space-y-0.5">
                      <span className="block font-bold text-slate-700">Two-Factor Authentication (2FA)</span>
                      <span className="block text-[9px] text-slate-400 font-medium">Requires email token code upon logins</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={twoFactor}
                      onChange={() => setTwoFactor(!twoFactor)}
                      className="rounded border-slate-300 text-brand-650 focus:ring-brand-500 h-4.5 w-4.5 cursor-pointer"
                    />
                  </label>
                </div>

                {/* Device Sessions */}
                <div className="space-y-3 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Device Logins</span>
                    <button
                      type="button"
                      onClick={handleLogoutAllDevices}
                      className="text-[10px] font-bold text-rose-600 hover:text-rose-700"
                    >
                      Log out all others
                    </button>
                  </div>

                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {sessions.map(s => (
                      <div key={s.id} className="p-2.5 border border-slate-100 rounded-xl flex items-start gap-2 text-[10px] font-semibold text-slate-500 bg-slate-50/50">
                        <Laptop className="h-4.5 w-4.5 text-slate-400 mt-0.5 shrink-0" />
                        <div className="space-y-0.5">
                          <span className="block font-bold text-slate-700">{s.device}</span>
                          <span className="block font-mono text-[9px]">IP: {s.ip} • Loc: {s.location}</span>
                          <span className="block text-[9px] text-brand-600 font-bold uppercase">{s.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
