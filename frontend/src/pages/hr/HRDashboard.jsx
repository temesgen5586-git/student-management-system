/**
 * HRDashboard - Dashboard overview for HR officers.
 * Displays key metrics and statistics for the HR department.
 * - Shows total staff, on leave today, pending requests, new hires
 * - Quick links to common HR actions
 * - Recent HR activities feed
 * - Charts for employee distribution and leave trends
 * - Pending leave requests alert
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getHRDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const HRDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [departmentDistribution, setDepartmentDistribution] = useState([]);
  const [leaveTrend, setLeaveTrend] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getHRDashboard();
        setStats([
          { label: 'Total Staff', value: data.totalStaff || '0', icon: '👔', color: 'from-blue-500 to-blue-600' },
          { label: 'On Leave Today', value: data.onLeaveToday || '0', icon: '🏖️', color: 'from-yellow-500 to-yellow-600' },
          { label: 'Pending Requests', value: data.pendingRequests || '0', icon: '📋', color: 'from-purple-500 to-purple-600' },
          { label: 'New Hires', value: data.newHires || '0', icon: '🎉', color: 'from-green-500 to-green-600' },
        ]);
        setDepartmentDistribution(data.departmentDistribution || []);
        setLeaveTrend(data.leaveTrend || []);
        setPendingRequests(data.pendingRequestsList || []);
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
        title="HR Dashboard"
        subtitle={`Welcome, ${user?.fullName || 'HR'}! Here's your HR overview.`}
        icon="👔"
      />

      <DashboardCards stats={stats} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PieChart
          data={departmentDistribution}
          title="Employee Distribution by Department"
        />
        <BarChart
          data={leaveTrend}
          xKey="month"
          yKey="requests"
          color="#8B5CF6"
          title="Leave Requests Trend"
        />
      </div>

      {/* Pending Requests & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Requests */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Pending Requests</h3>
            {pendingRequests.length > 0 && (
              <Link to="/hr/leave" className="text-sm text-primary hover:underline">
                View All
              </Link>
            )}
          </div>
          {pendingRequests.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pending requests</p>
          ) : (
            <div className="space-y-3">
              {pendingRequests.slice(0, 5).map((item, index) => (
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
          <Link to="/hr/staff" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">👔</span>
            <span className="text-sm">Staff Directory</span>
          </Link>
          <Link to="/hr/leave" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📅</span>
            <span className="text-sm">Leave Calendar</span>
          </Link>
          <Link to="/hr/salary" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">💰</span>
            <span className="text-sm">Salary Management</span>
          </Link>
          <Link to="/hr/download-salary" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📄</span>
            <span className="text-sm">Download Slip</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;