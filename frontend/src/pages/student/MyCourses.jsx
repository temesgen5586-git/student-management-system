/**
 * MyCourses - Student can view all enrolled courses.
 * - List all enrolled courses with details
 * - Show course progress
 * - View course schedule
 * - Access course materials
 * - View instructor details
 * - Track course completion status
 * - Filter by semester or status
 * - Search functionality
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getStudentEnrollments } from '../../services/studentService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MyCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getStudentEnrollments(user.id);
        setCourses(data);
      } catch (error) {
        toast.error('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [user]);

  const filteredCourses = courses.filter(course => {
    if (filter !== 'all' && course.status !== filter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return course.name?.toLowerCase().includes(term) ||
             course.code?.toLowerCase().includes(term) ||
             course.instructor?.toLowerCase().includes(term);
    }
    return true;
  });

  const getStatusBadge = (status) => {
    const badges = {
      'active': 'badge-success',
      'completed': 'badge-info',
      'dropped': 'badge-danger',
      'pending': 'badge-warning',
    };
    return badges[status] || 'badge-neutral';
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="My Courses"
        subtitle="Courses you are enrolled in"
        icon="📚"
        actions={
          <>
            <input
              type="text"
              className="input-field w-48 py-2"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="input-field w-auto py-2"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Courses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </>
        }
      />

      {filteredCourses.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl block mb-3">📚</span>
          <p className="text-muted-foreground">No courses found</p>
          {searchTerm && <p className="text-xs text-muted-foreground">Try adjusting your search</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course, index) => (
            <div key={index} className="card card-hover">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="badge badge-info font-mono">{course.code}</span>
                  <h3 className="font-semibold text-lg mt-1">{course.name}</h3>
                </div>
                <span className={`badge ${getStatusBadge(course.status)}`}>
                  {course.status || 'Active'}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Instructor</span>
                  <span className="font-medium">{course.instructor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Semester</span>
                  <span>{course.semester}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Credits</span>
                  <span>{course.credits || 3}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Progress</span>
                  <span>{course.progress || 0}%</span>
                </div>
                <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(course.progress || 0, 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-4 pt-3 border-t border-border">
                <button className="btn-secondary text-sm flex-1" onClick={() => toast.info('Course materials coming soon')}>
                  📖 Materials
                </button>
                <button className="btn-secondary text-sm flex-1" onClick={() => toast.info('Schedule coming soon')}>
                  📅 Schedule
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;