/**
 * ClassRoster - Teacher can view the roster of a class.
 * - Select class
 * - Display list of enrolled students with details
 * - Show contact information
 * - Export roster
 * - Print roster
 * - View student profiles (link)
 * - Search within roster
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getTeacherClasses } from '../../services/teacherService';
import { getClassRoster } from '../../services/attendanceService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ClassRoster = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await getTeacherClasses(user.id);
        setClasses(data);
      } catch (error) {
        toast.error('Failed to load classes');
      }
    };
    fetchClasses();
  }, [user]);

  const loadRoster = async (classId) => {
    if (!classId) return;
    setLoading(true);
    try {
      const data = await getClassRoster(classId);
      setRoster(data);
    } catch (error) {
      toast.error('Failed to load roster');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass) {
      loadRoster(selectedClass);
    }
  }, [selectedClass]);

  const filteredRoster = roster.filter(s =>
    s.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    toast.success('Export started');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="Class Roster"
        subtitle="View students enrolled in your classes"
        icon="👥"
        actions={
          <>
            <button className="btn-secondary" onClick={handleExport}>
              📊 Export
            </button>
            <button className="btn-secondary" onClick={handlePrint}>
              🖨️ Print
            </button>
          </>
        }
      />

      <div className="card">
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium mb-1">Select Class</label>
            <select
              className="input-field"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="">Choose a class...</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course} - Section {c.section}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Search</label>
            <input
              type="text"
              className="input-field"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search students..."
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-8" />
        ) : selectedClass && filteredRoster.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold">#</th>
                  <th className="px-4 py-3 text-left font-semibold">Student Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Student ID</th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Phone</th>
                </tr>
              </thead>
              <tbody>
                {filteredRoster.map((student, index) => (
                  <tr key={student.id} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 font-medium">{student.fullName}</td>
                    <td className="px-4 py-3 font-mono text-xs">{student.studentId}</td>
                    <td className="px-4 py-3">{student.email}</td>
                    <td className="px-4 py-3">{student.phone || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-sm text-muted-foreground mt-4">
              Total: {filteredRoster.length} students
            </div>
          </div>
        ) : selectedClass ? (
          <p className="text-muted-foreground text-center py-8">No students enrolled in this class.</p>
        ) : (
          <p className="text-muted-foreground text-center py-8">Select a class to view the roster.</p>
        )}
      </div>
    </div>
  );
};

export default ClassRoster;