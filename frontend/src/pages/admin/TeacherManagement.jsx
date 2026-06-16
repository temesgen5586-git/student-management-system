import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getTeachers, deleteTeacher } from '../../services/teacherService';
import toast from 'react-hot-toast';

const TeacherManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'firstName', label: 'First Name', sortable: true },
    { key: 'lastName', label: 'Last Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'department', label: 'Department' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getTeachers();
        setTeachers(data);
      } catch (error) {
        toast.error('Failed to load teachers');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Teacher Management" subtitle="Manage all teachers" icon="👨‍🏫" actions={<button className="btn-primary">+ Add Teacher</button>} />
      <DataTable columns={columns} data={teachers} isLoading={loading} onRowClick={(row) => console.log('Edit', row)} />
    </div>
  );
};

export default TeacherManagement;