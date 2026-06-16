import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAdminDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [enrollmentData, setEnrollmentData] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAdminDashboard();
        setStats([
          { label: 'Total Students', value: data.totalStudents || '0', icon: '🎓', color: 'from-blue-500 to-blue-600' },
          { label: 'Total Teachers', value: data.totalTeachers || '0', icon: '👨‍🏫', color: 'from-green-500 to-green-600' },
          { label: 'Total Courses', value: data.totalCourses || '0', icon: '📚', color: 'from-purple-500 to-purple-600' },
          { label: 'Revenue', value: `$${data.totalRevenue || '0'}`, icon: '💰', color: 'from-amber-500 to-amber-600' },
        ]);
        setEnrollmentData(data.enrollmentTrend || []);
        setDepartmentData(data.departmentDistribution || []);
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[400px]" />;

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" subtitle={`Welcome, ${user?.fullName || 'Admin'}`} icon="📊" />
      <DashboardCards stats={stats} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart data={enrollmentData} xKey="month" yKey="count" title="Enrollment Trend" />
        <PieChart data={departmentData} title="Department Distribution" />
      </div>
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {['Add Student', 'Add Teacher', 'Create Course', 'Generate Report'].map((action, i) => (
            <button key={i} className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
              <span className="text-2xl block">📋</span>
              <span className="text-sm">{action}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;