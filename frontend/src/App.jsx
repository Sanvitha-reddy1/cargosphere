import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';

// Pages
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TruckManagementPage from './pages/TruckManagementPage.jsx';
import TruckDetailPage from './pages/TruckDetailPage.jsx';
import WorkerDashboardPage from './pages/WorkerDashboardPage.jsx';

import ProductManagementPage from './pages/ProductManagementPage.jsx';
import ShipmentManagementPage from './pages/ShipmentManagementPage.jsx';
import LoadingPlanPage from './pages/LoadingPlanPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import WorkerGuidedLoadingPage from './pages/WorkerGuidedLoadingPage.jsx';
import ManagerLiveTrackingPage from './pages/ManagerLiveTrackingPage.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Authentication Path */}
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/worker/dashboard"
            element={
              <ProtectedRoute allowedRoles={['worker']}>
                <WorkerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/worker/loading/:shipmentId"
            element={
              <ProtectedRoute allowedRoles={['worker']}>
                <WorkerGuidedLoadingPage />
              </ProtectedRoute>
            }
          />

          {/* Manager Operations Paths (Protected to Manager role) */}
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <DashboardPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/trucks"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <TruckManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/trucks/:id"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <TruckDetailPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/shipments"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <ShipmentManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <ProductManagementPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/loading-plan"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <LoadingPlanPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <AnalyticsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/live-tracking"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <ManagerLiveTrackingPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['manager']}>
                <DashboardLayout>
                  <ProfilePage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback Catch All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
