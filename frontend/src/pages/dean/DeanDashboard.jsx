/**
 * DeanDashboard - Dashboard overview for the Dean.
 * Displays key metrics and statistics for the entire faculty.
 * - Shows total faculties, departments, teachers, and students
 * - Quick links to common dean actions
 * - Recent activity feed
 * - Chart showing department performance
 * - Certificate approval alerts
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getDeanDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const DeanDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [departmentPerformance, setDepartmentPerformance] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDeanDashboard();
        setStats([
          { label: 'Faculties', value: data.totalFaculties || '0', icon: '🏛️', color: 'from-blue-500 to-blue-600' },
          { label: 'Departments', value: data.totalDepartments || '0', icon: '📚', color: 'from-green-500 to-green-600' },
          { label: 'Teachers', value: data.totalTeachers || '0', icon: '👨‍🏫', color: 'from-purple-500 to-purple-600' },
          { label: 'Students', value: data.totalStudents || '0', icon: '🎓', color: 'from-amber-500 to-amber-600' },
        ]);
        setDepartmentPerformance(data.departmentPerformance || []);
        setPendingApprovals(data.pendingApprovals || []);
        setRecentActivities(data.recentActivities || []);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dean Dashboard"
        subtitle={`Welcome, ${user?.fullName || 'Dean'}! Here's your faculty overview.`}
        icon="🏛️"
      />

      <DashboardCards stats={stats} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart
          data={departmentPerformance}
          xKey="department"
          yKey="performance"
          color="#3B82F6"
          title="Department Performance"
        />
        <PieChart
          data={departmentPerformance.map(d => ({ name: d.department, value: d.studentCount }))}
          title="Student Distribution by Department"
        />
      </div>

      {/* Pending Approvals & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Pending Approvals</h3>
            {pendingApprovals.length > 0 && (
              <Link to="/dean/approve-hod" className="text-sm text-primary hover:underline">
                View All
              </Link>
            )}
          </div>
          {pendingApprovals.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pending approvals</p>
          ) : (
            <div className="space-y-3">
              {pendingApprovals.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                  <span className="badge badge-warning">Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
          {recentActivities.length === 0 ? (
            <p className="text-muted-foreground text-sm">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {recentActivities.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                  <span className="text-2xl">{activity.icon || '📋'}</span>
                  <div className="flex-1">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <Link to="/dean/faculties" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">🏛️</span>
            <span className="text-sm">View Faculties</span>
          </Link>
          <Link to="/dean/teachers" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">👨‍🏫</span>
            <span className="text-sm">View Teachers</span>
          </Link>
          <Link to="/dean/certificates" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📜</span>
            <span className="text-sm">Approve Certificates</span>
          </Link>
          <Link to="/dean/performance" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📊</span>
            <span className="text-sm">View Reports</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DeanDashboard;