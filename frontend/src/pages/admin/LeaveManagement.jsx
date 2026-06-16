import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getLeaves, approveLeave } from '../../services/leaveService';
import toast from 'react-hot-toast';

const LeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'staff', label: 'Staff' },
    { key: 'type', label: 'Type' },
    { key: 'from', label: 'From', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'to', label: 'To', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'approved' ? 'badge-success' : v === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{v}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getLeaves();
        setLeaves(data);
      } catch (error) {
        toast.error('Failed to load leaves');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Leave Management" subtitle="Manage leave requests" icon="🏖️" actions={<button className="btn-secondary">📊 Export</button>} />
      <DataTable columns={columns} data={leaves} isLoading={loading} />
    </div>
  );
};

export default LeaveManagement;