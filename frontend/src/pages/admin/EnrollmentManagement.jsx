import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getEnrollments } from '../../services/enrollmentService';
import toast from 'react-hot-toast';

const EnrollmentManagement = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'student', label: 'Student' },
    { key: 'course', label: 'Course' },
    { key: 'semester', label: 'Semester' },
    { key: 'grade', label: 'Grade' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getEnrollments();
        setEnrollments(data);
      } catch (error) {
        toast.error('Failed to load enrollments');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Enrollment Management" subtitle="Manage student enrollments" icon="📝" actions={<button className="btn-primary">+ Enroll Student</button>} />
      <DataTable columns={columns} data={enrollments} isLoading={loading} />
    </div>
  );
};

export default EnrollmentManagement;