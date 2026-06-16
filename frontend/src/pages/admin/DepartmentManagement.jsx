import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'name', label: 'Department Name', sortable: true },
    { key: 'code', label: 'Code' },
    { key: 'faculty', label: 'Faculty' },
    { key: 'hod', label: 'HOD' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getDepartments();
        setDepartments(data);
      } catch (error) {
        toast.error('Failed to load departments');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Department Management" subtitle="Manage departments" icon="📚" actions={<button className="btn-primary">+ Add Department</button>} />
      <DataTable columns={columns} data={departments} isLoading={loading} />
    </div>
  );
};

export default DepartmentManagement;