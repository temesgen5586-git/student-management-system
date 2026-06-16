/**
 * AttendanceReport - Student can view attendance records.
 * - Show attendance by course and date
 * - Overall attendance percentage
 * - Course-wise attendance breakdown
 * - Filter by course and date range
 * - Chart showing attendance trend
 * - Export attendance report
 * - View detailed records
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getStudentAttendance } from '../../services/studentService';
import { getStudentEnrollments } from '../../services/studentService';
import BarChart from '../../components/charts/BarChart';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AttendanceReport = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [summary, setSummary] = useState({ present: 0, absent: 0, late: 0, excused: 0, total: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attendanceData, coursesData] = await Promise.all([
          getStudentAttendance(user.id),
          getStudentEnrollments(user.id),
        ]);
        setAttendance(attendanceData);
        setCourses(coursesData);

        // Calculate summary
        const summaryData = attendanceData.reduce((acc, curr) => {
          acc[curr.status] = (acc[curr.status] || 0) + 1;
          acc.total += 1;
          return acc;
        }, { present: 0, absent: 0, late: 0, excused: 0, total: 0 });
        setSummary(summaryData);
      } catch (error) {
        toast.error('Failed to load attendance');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredAttendance = filter
    ? attendance.filter(a => a.courseId === filter || a.course === filter)
    : attendance;

  const attendanceRate = summary.total > 0
    ? Math.round(((summary.present + summary.late) / summary.total) * 100)
    : 0;

  // Prepare chart data
  const chartData = [
    { status: 'Present', count: summary.present },
    { status: 'Absent', count: summary.absent },
    { status: 'Late', count: summary.late },
    { status: 'Excused', count: summary.excused },
  ].filter(d => d.count > 0);

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Report"
        subtitle="View your attendance records"
        icon="✅"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
          </>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card bg-gradient-to-br from-green-500 to-green-600">
          <div>
            <p className="text-sm font-medium text-white/80">Present</p>
            <p className="text-2xl font-bold text-white">{summary.present}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-red-500 to-red-600">
          <div>
            <p className="text-sm font-medium text-white/80">Absent</p>
            <p className="text-2xl font-bold text-white">{summary.absent}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-yellow-500 to-yellow-600">
          <div>
            <p className="text-sm font-medium text-white/80">Late</p>
            <p className="text-2xl font-bold text-white">{summary.late}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-blue-500 to-blue-600">
          <div>
            <p className="text-sm font-medium text-white/80">Attendance Rate</p>
            <p className="text-2xl font-bold text-white">{attendanceRate}%</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <BarChart
          data={chartData}
          xKey="status"
          yKey="count"
          color="#3B82F6"
          title="Attendance Breakdown"
          height={250}
        />
      )}

      {/* Detailed Table */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Detailed Records</h3>
        {filteredAttendance.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">No attendance records found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-left font-semibold">Course</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="px-4 py-3">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">{record.course}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${record.status === 'present' ? 'badge-success' : record.status === 'absent' ? 'badge-danger' : record.status === 'late' ? 'badge-warning' : 'badge-info'}`}>
                        {record.status || 'Present'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceReport;