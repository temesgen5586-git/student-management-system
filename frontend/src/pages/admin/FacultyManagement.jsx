import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getFaculties, deleteFaculty } from '../../services/facultyService';
import toast from 'react-hot-toast';

const FacultyManagement = () => {
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'name', label: 'Faculty Name', sortable: true },
    { key: 'code', label: 'Code' },
    { key: 'dean', label: 'Dean' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getFaculties();
        setFaculties(data);
      } catch (error) {
        toast.error('Failed to load faculties');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Faculty Management" subtitle="Manage faculties/schools" icon="🏛️" actions={<button className="btn-primary">+ Add Faculty</button>} />
      <DataTable columns={columns} data={faculties} isLoading={loading} />
    </div>
  );
};

export default FacultyManagement;