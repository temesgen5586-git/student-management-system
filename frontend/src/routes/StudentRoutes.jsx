/**
 * Student-specific routes
 * - All routes under /student/*
 * - Protected by RoleBasedRoute with 'student' role
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard'));
const MyCourses = lazy(() => import('../pages/student/MyCourses'));
const AttendanceReport = lazy(() => import('../pages/student/AttendanceReport'));
const MyGrades = lazy(() => import('../pages/student/MyGrades'));
const FeeStatus = lazy(() => import('../pages/student/FeeStatus'));
const MakePayment = lazy(() => import('../pages/student/MakePayment'));
const RequestCertificate = lazy(() => import('../pages/student/RequestCertificate'));
const MyCertificates = lazy(() => import('../pages/student/MyCertificates'));
const StudentProfile = lazy(() => import('../pages/student/StudentProfile'));

const StudentRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['student']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="courses" element={<MyCourses />} />
            <Route path="attendance" element={<AttendanceReport />} />
            <Route path="grades" element={<MyGrades />} />
            <Route path="fees" element={<FeeStatus />} />
            <Route path="payment" element={<MakePayment />} />
            <Route path="certificates" element={<MyCertificates />} />
            <Route path="request-certificate" element={<RequestCertificate />} />
            <Route path="profile" element={<StudentProfile />} />
            
            <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default StudentRoutes;