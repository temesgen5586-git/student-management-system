import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCourses } from '../../services/courseService';
import toast from 'react-hot-toast';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'code', label: 'Course Code', sortable: true },
    { key: 'name', label: 'Course Name', sortable: true },
    { key: 'credits', label: 'Credits' },
    { key: 'department', label: 'Department' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getCourses();
        setCourses(data);
      } catch (error) {
        toast.error('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Course Management" subtitle="Manage course catalog" icon="📖" actions={<button className="btn-primary">+ Add Course</button>} />
      <DataTable columns={columns} data={courses} isLoading={loading} />
    </div>
  );
};

export default CourseManagement;