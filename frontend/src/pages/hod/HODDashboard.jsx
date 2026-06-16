/**
 * HODDashboard - Dashboard overview for Head of Department.
 * Displays key metrics and statistics for the department.
 * - Shows teachers, courses, students, and pending approvals
 * - Quick links to common HOD actions
 * - Recent department activity feed
 * - Charts for grade distribution and attendance trends
 * - Pending leave requests alert
 * - Certificate verification alerts
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getHODDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const HODDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [gradeDistribution, setGradeDistribution] = useState([]);
  const [attendanceTrend, setAttendanceTrend] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getHODDashboard();
        setStats([
          { label: 'Teachers', value: data.totalTeachers || '0', icon: '👨‍🏫', color: 'from-blue-500 to-blue-600' },
          { label: 'Courses', value: data.totalCourses || '0', icon: '📖', color: 'from-green-500 to-green-600' },
          { label: 'Students', value: data.totalStudents || '0', icon: '🎓', color: 'from-purple-500 to-purple-600' },
          { label: 'Pending Approvals', value: data.pendingApprovals || '0', icon: '⏳', color: 'from-amber-500 to-amber-600' },
        ]);
        setGradeDistribution(data.gradeDistribution || []);
        setAttendanceTrend(data.attendanceTrend || []);
        setPendingApprovals(data.pendingApprovalsList || []);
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
        title="HOD Dashboard"
        subtitle={`Welcome, ${user?.fullName || 'HOD'}! Here's your department overview.`}
        icon="📚"
      />

      <DashboardCards stats={stats} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PieChart
          data={gradeDistribution}
          title="Grade Distribution"
        />
        <BarChart
          data={attendanceTrend}
          xKey="month"
          yKey="attendance"
          color="#10B981"
          title="Attendance Trend"
        />
      </div>

      {/* Pending Approvals & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Pending Approvals</h3>
            {pendingApprovals.length > 0 && (
              <Link to="/hod/leave-approvals" className="text-sm text-primary hover:underline">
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
          <Link to="/hod/teachers" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">👨‍🏫</span>
            <span className="text-sm">Manage Teachers</span>
          </Link>
          <Link to="/hod/courses" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📖</span>
            <span className="text-sm">Manage Courses</span>
          </Link>
          <Link to="/hod/class-offerings" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📋</span>
            <span className="text-sm">Class Offerings</span>
          </Link>
          <Link to="/hod/leave-approvals" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">✅</span>
            <span className="text-sm">Leave Approvals</span>
          </Link>
          <Link to="/hod/certificates" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📜</span>
            <span className="text-sm">Certificates</span>
          </Link>
          <Link to="/hod/grades" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📈</span>
            <span className="text-sm">Grade Analytics</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HODDashboard;