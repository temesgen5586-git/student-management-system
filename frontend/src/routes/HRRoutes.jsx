/**
 * HR-specific routes
 * - All routes under /hr/*
 * - Protected by RoleBasedRoute with 'hr' role
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

const HRDashboard = lazy(() => import('../pages/hr/HRDashboard'));
const StaffDirectory = lazy(() => import('../pages/hr/StaffDirectory'));
const LeaveCalendar = lazy(() => import('../pages/hr/LeaveCalendar'));
const SalaryManagement = lazy(() => import('../pages/hr/SalaryManagement'));
const DownloadSalarySlip = lazy(() => import('../pages/hr/DownloadSalarySlip'));

const HRRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['hr']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<HRDashboard />} />
            <Route path="staff" element={<StaffDirectory />} />
            <Route path="leave" element={<LeaveCalendar />} />
            <Route path="salary" element={<SalaryManagement />} />
            <Route path="download-salary" element={<DownloadSalarySlip />} />
            
            <Route path="*" element={<Navigate to="/hr/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default HRRoutes;