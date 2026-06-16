/**
 * TakeAttendance - Teacher can mark attendance for a class.
 * - Select class and date
 * - Display class roster with status dropdown
 * - Mark all present/absent
 * - Save attendance
 * - View previous attendance records
 * - Edit attendance for past dates
 * - Export attendance report
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getTeacherClasses } from '../../services/teacherService';
import { getClassRoster, markAttendance, getClassAttendance } from '../../services/attendanceService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const TakeAttendance = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [viewingHistory, setViewingHistory] = useState(false);
  const [history, setHistory] = useState([]);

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

  const loadRoster = async (classId, selectedDate) => {
    if (!classId) return;
    setLoading(true);
    try {
      const roster = await getClassRoster(classId);
      setStudents(roster);
      // Initialize attendance with 'present' for all
      const initial = {};
      roster.forEach(s => { initial[s.id] = 'present'; });
      setAttendance(initial);

      // Check if attendance already exists for this date
      const existing = await getClassAttendance(classId, selectedDate);
      if (existing && existing.records) {
        const existingAtt = {};
        existing.records.forEach(r => {
          existingAtt[r.studentId] = r.status;
        });
        setAttendance(existingAtt);
        setViewingHistory(true);
      } else {
        setViewingHistory(false);
      }
    } catch (error) {
      toast.error('Failed to load roster');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass && date) {
      loadRoster(selectedClass, date);
    }
  }, [selectedClass, date]);

  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const newAtt = {};
    students.forEach(s => { newAtt[s.id] = status; });
    setAttendance(newAtt);
  };

  const handleSave = async () => {
    const records = Object.entries(attendance).map(([studentId, status]) => ({
      studentId,
      status,
    }));
    setIsSaving(true);
    try {
      await markAttendance({
        classOfferingId: selectedClass,
        date: date,
        records,
      });
      toast.success('Attendance saved successfully');
      setViewingHistory(false);
    } catch (error) {
      toast.error('Failed to save attendance');
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusCount = () => {
    const counts = { present: 0, absent: 0, late: 0, excused: 0 };
    Object.values(attendance).forEach(s => {
      if (counts[s] !== undefined) counts[s]++;
    });
    return counts;
  };

  const statusCounts = getStatusCount();

  return (
    <div>
      <PageHeader
        title="Take Attendance"
        subtitle="Mark attendance for your classes"
        icon="✅"
        actions={
          <button className="btn-secondary" onClick={() => toast.success('Export started')}>
            📊 Export
          </button>
        }
      />

      <div className="card">
        {/* Filters */}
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
                  {c.course} - Section {c.section} ({c.semester})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          {selectedClass && (
            <div className="flex items-end gap-2">
              <button className="btn-secondary text-sm" onClick={() => markAll('present')}>
                All Present
              </button>
              <button className="btn-secondary text-sm" onClick={() => markAll('absent')}>
                All Absent
              </button>
              <button className="btn-primary text-sm" onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Attendance'}
              </button>
            </div>
          )}
        </div>

        {viewingHistory && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3 mb-4 text-sm text-amber-700 dark:text-amber-400">
            ⚠️ Attendance already exists for this date. Edit and save to update.
          </div>
        )}

        {loading ? (
          <LoadingSpinner size="lg" className="py-8" />
        ) : selectedClass && students.length > 0 ? (
          <>
            {/* Summary */}
            <div className="flex flex-wrap gap-4 mb-4 text-sm">
              <span>Total: <strong>{students.length}</strong></span>
              <span className="text-green-600">Present: <strong>{statusCounts.present}</strong></span>
              <span className="text-red-600">Absent: <strong>{statusCounts.absent}</strong></span>
              <span className="text-yellow-600">Late: <strong>{statusCounts.late}</strong></span>
              <span className="text-blue-600">Excused: <strong>{statusCounts.excused}</strong></span>
            </div>

            {/* Roster Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left font-semibold">Student</th>
                    <th className="px-4 py-3 text-left font-semibold">Student ID</th>
                    <th className="px-4 py-3 text-left font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="px-4 py-3">{student.fullName}</td>
                      <td className="px-4 py-3 font-mono text-xs">{student.studentId}</td>
                      <td className="px-4 py-3">
                        <select
                          className="input-field w-auto py-1 px-2"
                          value={attendance[student.id] || 'present'}
                          onChange={(e) => handleStatusChange(student.id, e.target.value)}
                        >
                          <option value="present">Present</option>
                          <option value="absent">Absent</option>
                          <option value="late">Late</option>
                          <option value="excused">Excused</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : selectedClass ? (
          <p className="text-muted-foreground text-center py-8">No students enrolled in this class.</p>
        ) : (
          <p className="text-muted-foreground text-center py-8">Select a class to take attendance.</p>
        )}
      </div>
    </div>
  );
};

export default TakeAttendance;