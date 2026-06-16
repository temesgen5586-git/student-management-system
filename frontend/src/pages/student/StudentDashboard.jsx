/**
 * StudentDashboard - Dashboard overview for students.
 * Displays key metrics and statistics for the student.
 * - Shows current GPA, courses enrolled, attendance rate, upcoming exams
 * - Quick links to common student actions
 * - Recent course activity feed
 * - Upcoming deadlines and events
 * - Course progress tracking
 * - Latest grades and notifications
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getStudentDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [gradeTrend, setGradeTrend] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getStudentDashboard();
        setStats([
          { label: 'Current GPA', value: data.gpa || '3.8', icon: '📈', color: 'from-green-500 to-green-600' },
          { label: 'Courses Enrolled', value: data.coursesEnrolled || '0', icon: '📚', color: 'from-blue-500 to-blue-600' },
          { label: 'Attendance', value: `${data.attendanceRate || 0}%`, icon: '✅', color: 'from-purple-500 to-purple-600' },
          { label: 'Upcoming Exams', value: data.upcomingExams || '0', icon: '📝', color: 'from-amber-500 to-amber-600' },
        ]);
        setGradeTrend(data.gradeTrend || []);
        setUpcomingEvents(data.upcomingEvents || []);
        setRecentCourses(data.recentCourses || []);
        setNotifications(data.notifications || []);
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
        title="Student Dashboard"
        subtitle={`Welcome, ${user?.fullName || 'Student'}! Here's your academic overview.`}
        icon="📊"
      />

      <DashboardCards stats={stats} />

      {/* Charts and Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart
          data={gradeTrend}
          xKey="course"
          yKey="grade"
          color="#3B82F6"
          title="Grade Trend by Course"
        />
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
          {upcomingEvents.length === 0 ? (
            <p className="text-muted-foreground text-sm">No upcoming events</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.slice(0, 5).map((event, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                  </div>
                  <span className={`badge ${event.priority === 'high' ? 'badge-danger' : event.priority === 'medium' ? 'badge-warning' : 'badge-info'}`}>
                    {new Date(event.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Courses and Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Courses</h3>
            <Link to="/student/courses" className="text-sm text-primary hover:underline">
              View All
            </Link>
          </div>
          {recentCourses.length === 0 ? (
            <p className="text-muted-foreground text-sm">No courses enrolled</p>
          ) : (
            <div className="space-y-3">
              {recentCourses.slice(0, 5).map((course, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                  <div>
                    <p className="font-medium">{course.name}</p>
                    <p className="text-xs text-muted-foreground">{course.code} • {course.instructor}</p>
                  </div>
                  <span className={`badge ${course.progress === 'completed' ? 'badge-success' : 'badge-info'}`}>
                    {course.progress || 'In Progress'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Latest Notifications</h3>
          {notifications.length === 0 ? (
            <p className="text-muted-foreground text-sm">No notifications</p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((notif, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                  <span className="text-2xl">{notif.icon || '📋'}</span>
                  <div className="flex-1">
                    <p className="text-sm">{notif.message}</p>
                    <p className="text-xs text-muted-foreground">{notif.time}</p>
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
          <Link to="/student/courses" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📚</span>
            <span className="text-sm">My Courses</span>
          </Link>
          <Link to="/student/attendance" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">✅</span>
            <span className="text-sm">Attendance</span>
          </Link>
          <Link to="/student/grades" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📈</span>
            <span className="text-sm">My Grades</span>
          </Link>
          <Link to="/student/payment" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">💳</span>
            <span className="text-sm">Make Payment</span>
          </Link>
          <Link to="/student/certificates" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📜</span>
            <span className="text-sm">Certificates</span>
          </Link>
          <Link to="/student/profile" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">👤</span>
            <span className="text-sm">Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;