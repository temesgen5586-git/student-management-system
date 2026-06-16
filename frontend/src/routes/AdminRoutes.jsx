/**
 * Admin-specific routes
 * - All routes under /admin/*
 * - Protected by RoleBasedRoute with 'admin' role
 * - Lazy-loads admin page components
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Lazy load admin pages
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('../pages/admin/UserManagement'));
const RolePermissionMatrix = lazy(() => import('../pages/admin/RolePermissionMatrix'));
const StudentManagement = lazy(() => import('../pages/admin/StudentManagement'));
const TeacherManagement = lazy(() => import('../pages/admin/TeacherManagement'));
const FacultyManagement = lazy(() => import('../pages/admin/FacultyManagement'));
const DepartmentManagement = lazy(() => import('../pages/admin/DepartmentManagement'));
const CourseManagement = lazy(() => import('../pages/admin/CourseManagement'));
const ClassOfferingManagement = lazy(() => import('../pages/admin/ClassOfferingManagement'));
const EnrollmentManagement = lazy(() => import('../pages/admin/EnrollmentManagement'));
const AttendanceReports = lazy(() => import('../pages/admin/AttendanceReports'));
const GradeManagement = lazy(() => import('../pages/admin/GradeManagement'));
const CostSharingConfig = lazy(() => import('../pages/admin/CostSharingConfig'));
const CertificateManagement = lazy(() => import('../pages/admin/CertificateManagement'));
const FeeStructure = lazy(() => import('../pages/admin/FeeStructure'));
const InvoiceManagement = lazy(() => import('../pages/admin/InvoiceManagement'));
const PaymentManagement = lazy(() => import('../pages/admin/PaymentManagement'));
const StaffManagement = lazy(() => import('../pages/admin/StaffManagement'));
const LeaveManagement = lazy(() => import('../pages/admin/LeaveManagement'));
const AuditLogViewer = lazy(() => import('../pages/admin/AuditLogViewer'));
const SystemSettings = lazy(() => import('../pages/admin/SystemSettings'));
const ReportsAnalytics = lazy(() => import('../pages/admin/ReportsAnalytics'));

const AdminRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['admin']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="roles" element={<RolePermissionMatrix />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="teachers" element={<TeacherManagement />} />
            <Route path="faculties" element={<FacultyManagement />} />
            <Route path="departments" element={<DepartmentManagement />} />
            <Route path="courses" element={<CourseManagement />} />
            <Route path="class-offerings" element={<ClassOfferingManagement />} />
            <Route path="enrollments" element={<EnrollmentManagement />} />
            <Route path="attendance" element={<AttendanceReports />} />
            <Route path="grades" element={<GradeManagement />} />
            <Route path="cost-sharing" element={<CostSharingConfig />} />
            <Route path="certificates" element={<CertificateManagement />} />
            <Route path="fees" element={<FeeStructure />} />
            <Route path="invoices" element={<InvoiceManagement />} />
            <Route path="payments" element={<PaymentManagement />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="leave" element={<LeaveManagement />} />
            <Route path="audit" element={<AuditLogViewer />} />
            <Route path="settings" element={<SystemSettings />} />
            <Route path="reports" element={<ReportsAnalytics />} />
            
            {/* Redirect unmatched admin routes to dashboard */}
            <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default AdminRoutes;