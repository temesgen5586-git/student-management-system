import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getStaff } from '../../services/staffService';
import toast from 'react-hot-toast';

const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'fullName', label: 'Full Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'position', label: 'Position' },
    { key: 'department', label: 'Department' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getStaff();
        setStaff(data);
      } catch (error) {
        toast.error('Failed to load staff');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Staff Management" subtitle="Manage non-teaching staff" icon="👔" actions={<button className="btn-primary">+ Add Staff</button>} />
      <DataTable columns={columns} data={staff} isLoading={loading} />
    </div>
  );
};

export default StaffManagement;