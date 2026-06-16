/**
 * MyClasses - Teacher can view all assigned classes.
 * - List all classes with details (course, section, semester, schedule)
 * - View class roster link
 * - Take attendance link
 * - Enter grades link
 * - View class schedule
 * - Filter by semester or status
 * - Search functionality
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getTeacherClasses } from '../../services/teacherService';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MyClasses = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await getTeacherClasses(user.id);
        setClasses(data);
      } catch (error) {
        toast.error('Failed to load classes');
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, [user]);

  const filteredClasses = classes.filter(cls => {
    if (filter !== 'all' && cls.status !== filter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return cls.course?.toLowerCase().includes(term) ||
             cls.section?.toLowerCase().includes(term) ||
             cls.room?.toLowerCase().includes(term);
    }
    return true;
  });

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="My Classes"
        subtitle="Classes you are teaching"
        icon="📚"
        actions={
          <>
            <input
              type="text"
              className="input-field w-48 py-2"
              placeholder="Search classes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="input-field w-auto py-2"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Classes</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </>
        }
      />

      {filteredClasses.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl block mb-3">📚</span>
          <p className="text-muted-foreground">No classes found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClasses.map((cls, index) => (
            <div key={index} className="card card-hover">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{cls.course}</h3>
                  <p className="text-sm text-muted-foreground">Section {cls.section}</p>
                </div>
                <span className={`badge ${cls.status === 'active' ? 'badge-success' : cls.status === 'completed' ? 'badge-info' : 'badge-warning'}`}>
                  {cls.status || 'Active'}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Semester</span>
                  <span>{cls.semester}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Room</span>
                  <span>{cls.room || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Schedule</span>
                  <span>{cls.schedule || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Students</span>
                  <span>{cls.enrolled || 0}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border">
                <Link to={`/teacher/attendance?class=${cls.id}`} className="btn-secondary text-sm flex-1 text-center">
                  ✅ Attendance
                </Link>
                <Link to={`/teacher/grades?class=${cls.id}`} className="btn-secondary text-sm flex-1 text-center">
                  📝 Grades
                </Link>
                <Link to={`/teacher/roster?class=${cls.id}`} className="btn-secondary text-sm flex-1 text-center">
                  👥 Roster
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyClasses;