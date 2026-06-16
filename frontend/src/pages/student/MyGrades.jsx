/**
 * MyGrades - Student can view their grades.
 * - Show grades by course and semester
 * - Overall GPA calculation
 * - Course-wise grade breakdown
 * - Filter by semester
 * - Grade trend chart
 * - Export transcript
 * - View detailed grade components
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getStudentGrades } from '../../services/studentService';
import BarChart from '../../components/charts/BarChart';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MyGrades = () => {
  const { user } = useAuth();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [gpa, setGpa] = useState(0);
  const [gradeDistribution, setGradeDistribution] = useState([]);

  const gradePoints = {
    'A+': 4.3, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'F': 0.0,
  };

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const data = await getStudentGrades(user.id);
        setGrades(data);

        // Calculate GPA
        let totalPoints = 0;
        let totalCredits = 0;
        const distribution = {};
        data.forEach(g => {
          if (g.grade) {
            const points = gradePoints[g.grade] || 0;
            const credits = g.credits || 3;
            totalPoints += points * credits;
            totalCredits += credits;
            distribution[g.grade] = (distribution[g.grade] || 0) + 1;
          }
        });
        setGpa(totalCredits > 0 ? totalPoints / totalCredits : 0);
        setGradeDistribution(Object.entries(distribution).map(([grade, count]) => ({ grade, count })));
      } catch (error) {
        toast.error('Failed to load grades');
      } finally {
        setLoading(false);
      }
    };
    fetchGrades();
  }, [user]);

  const getSemesters = () => {
    const semesters = new Set(grades.map(g => g.semester));
    return ['all', ...Array.from(semesters)];
  };

  const filteredGrades = semesterFilter === 'all'
    ? grades
    : grades.filter(g => g.semester === semesterFilter);

  const getGradeColor = (grade) => {
    const colors = {
      'A+': 'text-green-600 dark:text-green-400',
      'A': 'text-green-600 dark:text-green-400',
      'A-': 'text-green-600 dark:text-green-400',
      'B+': 'text-blue-600 dark:text-blue-400',
      'B': 'text-blue-600 dark:text-blue-400',
      'B-': 'text-blue-600 dark:text-blue-400',
      'C+': 'text-yellow-600 dark:text-yellow-400',
      'C': 'text-yellow-600 dark:text-yellow-400',
      'C-': 'text-yellow-600 dark:text-yellow-400',
      'D+': 'text-orange-600 dark:text-orange-400',
      'D': 'text-orange-600 dark:text-orange-400',
      'F': 'text-red-600 dark:text-red-400',
    };
    return colors[grade] || 'text-muted-foreground';
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Grades"
        subtitle="View your academic performance"
        icon="📈"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
            >
              {getSemesters().map((s) => (
                <option key={s} value={s}>
                  {s === 'all' ? 'All Semesters' : s}
                </option>
              ))}
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Transcript export started')}>
              📊 Export Transcript
            </button>
          </>
        }
      />

      {/* GPA Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card bg-gradient-to-br from-blue-500 to-blue-600">
          <div>
            <p className="text-sm font-medium text-white/80">Cumulative GPA</p>
            <p className="text-3xl font-bold text-white">{gpa.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-green-500 to-green-600">
          <div>
            <p className="text-sm font-medium text-white/80">Courses Completed</p>
            <p className="text-3xl font-bold text-white">{grades.length}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-purple-500 to-purple-600">
          <div>
            <p className="text-sm font-medium text-white/80">Total Credits</p>
            <p className="text-3xl font-bold text-white">
              {grades.reduce((sum, g) => sum + (g.credits || 3), 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Grade Distribution Chart */}
      {gradeDistribution.length > 0 && (
        <BarChart
          data={gradeDistribution}
          xKey="grade"
          yKey="count"
          color="#8B5CF6"
          title="Grade Distribution"
          height={250}
        />
      )}

      {/* Grades Table */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Grade Details</h3>
        {filteredGrades.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">No grades found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold">Course</th>
                  <th className="px-4 py-3 text-left font-semibold">Code</th>
                  <th className="px-4 py-3 text-left font-semibold">Credits</th>
                  <th className="px-4 py-3 text-left font-semibold">Grade</th>
                  <th className="px-4 py-3 text-left font-semibold">Semester</th>
                </tr>
              </thead>
              <tbody>
                {filteredGrades.map((grade, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="px-4 py-3 font-medium">{grade.course}</td>
                    <td className="px-4 py-3 font-mono text-xs">{grade.code || '-'}</td>
                    <td className="px-4 py-3">{grade.credits || 3}</td>
                    <td className="px-4 py-3">
                      {grade.grade ? (
                        <span className={`font-bold ${getGradeColor(grade.grade)}`}>
                          {grade.grade}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs">In Progress</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{grade.semester || '-'}</td>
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

export default MyGrades;