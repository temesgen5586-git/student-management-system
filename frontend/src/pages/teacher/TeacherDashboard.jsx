/**
 * TeacherDashboard - Dashboard overview for teachers.
 * Displays key metrics and statistics for the teacher.
 * - Shows my classes, total students, attendance today, pending grading
 * - Quick links to common teacher actions
 * - Recent class activity feed
 * - Upcoming classes schedule
 * - Pending leave requests
 * - Grade submission reminders
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getTeacherDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getTeacherDashboard();
        setStats([
          { label: 'My Classes', value: data.totalClasses || '0', icon: '📚', color: 'from-blue-500 to-blue-600' },
          { label: 'Total Students', value: data.totalStudents || '0', icon: '🎓', color: 'from-green-500 to-green-600' },
          { label: 'Attendance Today', value: `${data.attendanceToday || 0}%`, icon: '✅', color: 'from-purple-500 to-purple-600' },
          { label: 'Pending Grading', value: data.pendingGrading || '0', icon: '📝', color: 'from-amber-500 to-amber-600' },
        ]);
        setAttendanceData(data.attendanceTrend || []);
        setUpcomingClasses(data.upcomingClasses || []);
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
        title="Teacher Dashboard"
        subtitle={`Welcome, ${user?.fullName || 'Teacher'}! Here's your teaching overview.`}
        icon="👨‍🏫"
      />

      <DashboardCards stats={stats} />

      {/* Chart and Upcoming Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart
          data={attendanceData}
          xKey="day"
          yKey="attendance"
          color="#10B981"
          title="Attendance Trend (Last 7 Days)"
        />
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Upcoming Classes</h3>
            <Link to="/teacher/classes" className="text-sm text-primary hover:underline">
              View All
            </Link>
          </div>
          {upcomingClasses.length === 0 ? (
            <p className="text-muted-foreground text-sm">No upcoming classes</p>
          ) : (
            <div className="space-y-3">
              {upcomingClasses.slice(0, 5).map((cls, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                  <div>
                    <p className="font-medium">{cls.course}</p>
                    <p className="text-xs text-muted-foreground">{cls.room} • {cls.time}</p>
                  </div>
                  <span className="badge badge-info">{new Date(cls.date).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/teacher/attendance" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
              <span className="text-2xl block">✅</span>
              <span className="text-sm">Take Attendance</span>
            </Link>
            <Link to="/teacher/grades" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
              <span className="text-2xl block">📝</span>
              <span className="text-sm">Enter Grades</span>
            </Link>
            <Link to="/teacher/gradebook" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
              <span className="text-2xl block">📖</span>
              <span className="text-sm">Gradebook</span>
            </Link>
            <Link to="/teacher/leave" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
              <span className="text-2xl block">🏖️</span>
              <span className="text-sm">Leave Request</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;