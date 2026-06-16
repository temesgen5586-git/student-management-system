import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getPayments } from '../../services/paymentService';
import toast from 'react-hot-toast';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'student', label: 'Student' },
    { key: 'amount', label: 'Amount', render: (v) => `$${v}` },
    { key: 'method', label: 'Method' },
    { key: 'date', label: 'Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'completed' ? 'badge-success' : 'badge-warning'}`}>{v}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getPayments();
        setPayments(data);
      } catch (error) {
        toast.error('Failed to load payments');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Payment Management" subtitle="Manage payments" icon="💳" actions={<button className="btn-primary">+ Record Payment</button>} />
      <DataTable columns={columns} data={payments} isLoading={loading} />
    </div>
  );
};

export default PaymentManagement;