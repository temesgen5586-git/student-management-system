/**
 * Main application router
 * - Handles authentication routes (login, forgot password)
 * - Lazy-loads role-based route modules for better performance
 * - Redirects to appropriate dashboard based on user role
 */
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/common/Layout';
import PrivateRoute from '../components/common/PrivateRoute';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Auth Pages (eager load for fast access)
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';

// Lazy-load role-based route modules
const AdminRoutes = lazy(() => import('./AdminRoutes'));
const DeanRoutes = lazy(() => import('./DeanRoutes'));
const HODRoutes = lazy(() => import('./HODRoutes'));
const TeacherRoutes = lazy(() => import('./TeacherRoutes'));
const StudentRoutes = lazy(() => import('./StudentRoutes'));
const FinanceRoutes = lazy(() => import('./FinanceRoutes'));
const HRRoutes = lazy(() => import('./HRRoutes'));

// Common pages (lazy load)
const UserProfile = lazy(() => import('../pages/common/UserProfile'));
const NotificationsPanel = lazy(() => import('../pages/common/NotificationsPanel'));
const HelpSupport = lazy(() => import('../pages/common/HelpSupport'));

const AppRoutes = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Determine default dashboard route based on user role
  const getDefaultRoute = () => {
    if (!isAuthenticated) return '/login';
    const roleRoutes = {
      admin: '/admin/dashboard',
      dean: '/dean/dashboard',
      hod: '/hod/dashboard',
      teacher: '/teacher/dashboard',
      student: '/student/dashboard',
      finance: '/finance/dashboard',
      hr: '/hr/dashboard',
    };
    return roleRoutes[user?.role] || '/student/dashboard';
  };

  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="min-h-screen" />}>
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected routes with Layout */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout>
                <Navigate to={getDefaultRoute()} replace />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Layout>
                <Navigate to={getDefaultRoute()} replace />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Role-based route modules (nested under /:role) */}
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/dean/*" element={<DeanRoutes />} />
        <Route path="/hod/*" element={<HODRoutes />} />
        <Route path="/teacher/*" element={<TeacherRoutes />} />
        <Route path="/student/*" element={<StudentRoutes />} />
        <Route path="/finance/*" element={<FinanceRoutes />} />
        <Route path="/hr/*" element={<HRRoutes />} />

        {/* Common protected pages */}
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Layout>
                <UserProfile />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <PrivateRoute>
              <Layout>
                <NotificationsPanel />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/help"
          element={
            <PrivateRoute>
              <Layout>
                <HelpSupport />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Catch-all: redirect to dashboard or login */}
        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;