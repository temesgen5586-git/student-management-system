/**
 * HOD-specific routes
 * - All routes under /hod/*
 * - Protected by RoleBasedRoute with 'hod' role
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

const HODDashboard = lazy(() => import('../pages/hod/HODDashboard'));
const ManageDepartment = lazy(() => import('../pages/hod/ManageDepartment'));
const TeacherManagementHOD = lazy(() => import('../pages/hod/TeacherManagementHOD'));
const CourseManagementHOD = lazy(() => import('../pages/hod/CourseManagementHOD'));
const ClassOfferingManagementHOD = lazy(() => import('../pages/hod/ClassOfferingManagementHOD'));
const EnrollmentOverviewHOD = lazy(() => import('../pages/hod/EnrollmentOverviewHOD'));
const AttendanceReportsHOD = lazy(() => import('../pages/hod/AttendanceReportsHOD'));
const GradeAnalyticsHOD = lazy(() => import('../pages/hod/GradeAnalyticsHOD'));
const TeacherLeaveApprovals = lazy(() => import('../pages/hod/TeacherLeaveApprovals'));
const CertificateVerification = lazy(() => import('../pages/hod/CertificateVerification'));
const DownloadCertificateHOD = lazy(() => import('../pages/hod/DownloadCertificateHOD'));

const HODRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['hod']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<HODDashboard />} />
            <Route path="department" element={<ManageDepartment />} />
            <Route path="teachers" element={<TeacherManagementHOD />} />
            <Route path="courses" element={<CourseManagementHOD />} />
            <Route path="class-offerings" element={<ClassOfferingManagementHOD />} />
            <Route path="enrollments" element={<EnrollmentOverviewHOD />} />
            <Route path="attendance" element={<AttendanceReportsHOD />} />
            <Route path="grades" element={<GradeAnalyticsHOD />} />
            <Route path="leave-approvals" element={<TeacherLeaveApprovals />} />
            <Route path="certificates" element={<CertificateVerification />} />
            <Route path="download-certificate" element={<DownloadCertificateHOD />} />
            
            <Route path="*" element={<Navigate to="/hod/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default HODRoutes;