import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getGrades } from '../../services/gradeService';
import toast from 'react-hot-toast';

const GradeManagement = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'student', label: 'Student' },
    { key: 'course', label: 'Course' },
    { key: 'grade', label: 'Grade' },
    { key: 'semester', label: 'Semester' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'final' ? 'badge-success' : 'badge-warning'}`}>{v || 'Draft'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getGrades();
        setGrades(data);
      } catch (error) {
        toast.error('Failed to load grades');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Grade Management" subtitle="Manage student grades" icon="📈" actions={<button className="btn-primary">+ Enter Grades</button>} />
      <DataTable columns={columns} data={grades} isLoading={loading} />
    </div>
  );
};

export default GradeManagement;