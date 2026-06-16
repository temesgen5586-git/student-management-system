/**
 * GradebookView - Teacher can view the full gradebook for a class.
 * - Select class
 * - Display all students with all assignments/assessments
 * - Show overall grade calculation
 * - Export gradebook
 * - Print gradebook
 * - Filter by assignment type
 * - Add assignment columns (optional)
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getTeacherClasses } from '../../services/teacherService';
import { getClassGradeSheet } from '../../services/gradeService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const GradebookView = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [gradebook, setGradebook] = useState([]);
  const [loading, setLoading] = useState(false);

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

  const loadGradebook = async (classId) => {
    if (!classId) return;
    setLoading(true);
    try {
      const data = await getClassGradeSheet(classId);
      setGradebook(data);
    } catch (error) {
      toast.error('Failed to load gradebook');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass) {
      loadGradebook(selectedClass);
    }
  }, [selectedClass]);

  const handleExport = () => {
    toast.success('Export started');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="Gradebook View"
        subtitle="View full class gradebook"
        icon="📖"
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
        <div className="mb-6">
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

        {loading ? (
          <LoadingSpinner size="lg" className="py-8" />
        ) : selectedClass && gradebook.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-border">
                  <th className="px-4 py-3 text-left font-semibold">Student</th>
                  <th className="px-4 py-3 text-left font-semibold">ID</th>
                  {gradebook[0]?.assignments?.map((ass, idx) => (
                    <th key={idx} className="px-4 py-3 text-center font-semibold">{ass.name}</th>
                  ))}
                  <th className="px-4 py-3 text-center font-bold">Final</th>
                </tr>
              </thead>
              <tbody>
                {gradebook.map((row, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="px-4 py-3 font-medium">{row.student}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.studentId}</td>
                    {row.assignments?.map((ass, idx) => (
                      <td key={idx} className="px-4 py-3 text-center">
                        {ass.grade || '-'}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center font-bold text-primary">
                      {row.finalGrade || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : selectedClass ? (
          <p className="text-muted-foreground text-center py-8">No grade data available for this class.</p>
        ) : (
          <p className="text-muted-foreground text-center py-8">Select a class to view the gradebook.</p>
        )}
      </div>
    </div>
  );
};

export default GradebookView;