import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getInvoices } from '../../services/invoiceService';
import toast from 'react-hot-toast';

const InvoiceManagement = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #' },
    { key: 'student', label: 'Student' },
    { key: 'amount', label: 'Amount', render: (v) => `$${v}` },
    { key: 'dueDate', label: 'Due Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'paid' ? 'badge-success' : v === 'overdue' ? 'badge-danger' : 'badge-warning'}`}>{v}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getInvoices();
        setInvoices(data);
      } catch (error) {
        toast.error('Failed to load invoices');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Invoice Management" subtitle="Manage invoices" icon="🧾" actions={<button className="btn-primary">+ Create Invoice</button>} />
      <DataTable columns={columns} data={invoices} isLoading={loading} />
    </div>
  );
};

export default InvoiceManagement;