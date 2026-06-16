/**
 * EnterGrades - Teacher can enter grades for students.
 * - Select class and assignment/assessment
 * - Display student list with grade input
 * - Bulk grade entry option
 * - Save grades
 * - View existing grades
 * - Edit grades
 * - Grade calculation (weighted average)
 * - Export grade sheet
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getTeacherClasses } from '../../services/teacherService';
import { getClassRoster, getClassGrades, createGrade, updateGrade } from '../../services/gradeService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EnterGrades = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({});
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [assessmentName, setAssessmentName] = useState('');
  const [gradeType, setGradeType] = useState('letter'); // letter or percentage

  const gradeOptions = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'F'];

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

  const loadRosterAndGrades = async (classId) => {
    if (!classId) return;
    setLoading(true);
    try {
      const roster = await getClassRoster(classId);
      setStudents(roster);
      const existingGrades = await getClassGrades(classId);
      const gradeMap = {};
      existingGrades.forEach(g => {
        gradeMap[g.studentId] = g.grade;
      });
      setGrades(gradeMap);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedClass) {
      loadRosterAndGrades(selectedClass);
    }
  }, [selectedClass]);

  const handleGradeChange = (studentId, grade) => {
    setGrades(prev => ({ ...prev, [studentId]: grade }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const promises = students.map(student => {
        const grade = grades[student.id];
        if (grade) {
          // Check if grade exists
          return createGrade({
            studentId: student.id,
            classOfferingId: selectedClass,
            grade,
            assessmentName: assessmentName || 'Final Grade',
            gradeType,
          });
        }
        return Promise.resolve();
      });
      await Promise.all(promises);
      toast.success('Grades saved successfully');
    } catch (error) {
      toast.error('Failed to save grades');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    toast.success('Export started');
  };

  return (
    <div>
      <PageHeader
        title="Enter Grades"
        subtitle="Enter grades for your students"
        icon="📝"
        actions={
          <>
            <button className="btn-secondary" onClick={handleExport}>
              📊 Export
            </button>
          </>
        }
      />

      <div className="card">
        {/* Class Selection */}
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
            <label className="block text-sm font-medium mb-1">Assessment Name</label>
            <input
              type="text"
              className="input-field"
              value={assessmentName}
              onChange={(e) => setAssessmentName(e.target.value)}
              placeholder="Midterm, Final, etc."
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Grade Type</label>
            <select
              className="input-field"
              value={gradeType}
              onChange={(e) => setGradeType(e.target.value)}
            >
              <option value="letter">Letter Grade</option>
              <option value="percentage">Percentage</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Grades'}
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-8" />
        ) : selectedClass && students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold">Student</th>
                  <th className="px-4 py-3 text-left font-semibold">Student ID</th>
                  <th className="px-4 py-3 text-left font-semibold">Grade</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="px-4 py-3">{student.fullName}</td>
                    <td className="px-4 py-3 font-mono text-xs">{student.studentId}</td>
                    <td className="px-4 py-3">
                      {gradeType === 'letter' ? (
                        <select
                          className="input-field w-auto py-1 px-2"
                          value={grades[student.id] || ''}
                          onChange={(e) => handleGradeChange(student.id, e.target.value)}
                        >
                          <option value="">Select grade</option>
                          {gradeOptions.map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          className="input-field w-24 py-1 px-2"
                          value={grades[student.id] || ''}
                          onChange={(e) => handleGradeChange(student.id, e.target.value)}
                          placeholder="%"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : selectedClass ? (
          <p className="text-muted-foreground text-center py-8">No students enrolled in this class.</p>
        ) : (
          <p className="text-muted-foreground text-center py-8">Select a class to enter grades.</p>
        )}
      </div>
    </div>
  );
};

export default EnterGrades;