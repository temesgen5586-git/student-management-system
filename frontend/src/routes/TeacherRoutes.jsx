/**
 * Teacher-specific routes
 * - All routes under /teacher/*
 * - Protected by RoleBasedRoute with 'teacher' role
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

const TeacherDashboard = lazy(() => import('../pages/teacher/TeacherDashboard'));
const MyClasses = lazy(() => import('../pages/teacher/MyClasses'));
const TakeAttendance = lazy(() => import('../pages/teacher/TakeAttendance'));
const EnterGrades = lazy(() => import('../pages/teacher/EnterGrades'));
const GradebookView = lazy(() => import('../pages/teacher/GradebookView'));
const ClassRoster = lazy(() => import('../pages/teacher/ClassRoster'));
const LeaveRequestTeacher = lazy(() => import('../pages/teacher/LeaveRequestTeacher'));
const DownloadCertificateTeacher = lazy(() => import('../pages/teacher/DownloadCertificateTeacher'));

const TeacherRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['teacher']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="classes" element={<MyClasses />} />
            <Route path="attendance" element={<TakeAttendance />} />
            <Route path="grades" element={<EnterGrades />} />
            <Route path="gradebook" element={<GradebookView />} />
            <Route path="roster" element={<ClassRoster />} />
            <Route path="leave" element={<LeaveRequestTeacher />} />
            <Route path="download-certificate" element={<DownloadCertificateTeacher />} />
            
            <Route path="*" element={<Navigate to="/teacher/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default TeacherRoutes;