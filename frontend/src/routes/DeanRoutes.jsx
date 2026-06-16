/**
 * Dean-specific routes
 * - All routes under /dean/*
 * - Protected by RoleBasedRoute with 'dean' role
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DeanDashboard = lazy(() => import('../pages/dean/DeanDashboard'));
const ViewFaculties = lazy(() => import('../pages/dean/ViewFaculties'));
const ViewDepartments = lazy(() => import('../pages/dean/ViewDepartments'));
const ViewTeachers = lazy(() => import('../pages/dean/ViewTeachers'));
const ViewCourses = lazy(() => import('../pages/dean/ViewCourses'));
const ViewClassOfferings = lazy(() => import('../pages/dean/ViewClassOfferings'));
const DepartmentPerformanceReport = lazy(() => import('../pages/dean/DepartmentPerformanceReport'));
const ApproveHODRequests = lazy(() => import('../pages/dean/ApproveHODRequests'));
const CertificateApprovalBatch = lazy(() => import('../pages/dean/CertificateApprovalBatch'));
const DownloadCertificateDean = lazy(() => import('../pages/dean/DownloadCertificateDean'));

const DeanRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['dean']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<DeanDashboard />} />
            <Route path="faculties" element={<ViewFaculties />} />
            <Route path="departments" element={<ViewDepartments />} />
            <Route path="teachers" element={<ViewTeachers />} />
            <Route path="courses" element={<ViewCourses />} />
            <Route path="class-offerings" element={<ViewClassOfferings />} />
            <Route path="performance" element={<DepartmentPerformanceReport />} />
            <Route path="approve-hod" element={<ApproveHODRequests />} />
            <Route path="certificates" element={<CertificateApprovalBatch />} />
            <Route path="download-certificate" element={<DownloadCertificateDean />} />
            
            <Route path="*" element={<Navigate to="/dean/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default DeanRoutes;