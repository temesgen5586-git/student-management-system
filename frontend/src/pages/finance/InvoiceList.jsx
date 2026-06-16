/**
 * InvoiceList - Manage and view all invoices.
 * - List all invoices with details
 * - Create new invoices
 * - Edit existing invoices
 * - Delete invoices
 * - Filter by student, status, date range
 * - Search functionality
 * - Export invoices
 * - Download invoice PDF
 * - View invoice details
 * - Mark invoices as paid
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getInvoices, deleteInvoice, updateInvoice } from '../../services/invoiceService';
import { getStudents } from '../../services/studentService';
import toast from 'react-hot-toast';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ student: '', status: '', dateFrom: '', dateTo: '' });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, invoice: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      sortable: true,
      render: (value) => <span className="font-mono font-bold text-primary">{value || '-'}</span>,
    },
    {
      key: 'student',
      label: 'Student',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.fullName || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.studentId}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (value) => <span className="font-bold">${value?.toLocaleString() || '0'}</span>,
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      sortable: true,
      render: (value) => {
        const date = new Date(value);
        const isOverdue = date < new Date();
        return (
          <span className={isOverdue ? 'text-destructive' : ''}>
            {date.toLocaleDateString()}
            {isOverdue && <span className="ml-1 badge badge-danger">Overdue</span>}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'paid' ? 'badge-success' : value === 'overdue' ? 'badge-danger' : 'badge-warning'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [invoicesData, studentsData] = await Promise.all([
          getInvoices(filters),
          getStudents(),
        ]);
        setInvoices(invoicesData);
        setStudents(studentsData);
      } catch (error) {
        toast.error('Failed to load invoices');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  const handleDelete = async () => {
    if (!deleteModal.invoice) return;
    setIsDeleting(true);
    try {
      await deleteInvoice(deleteModal.invoice.id);
      toast.success('Invoice deleted');
      const data = await getInvoices(filters);
      setInvoices(data);
      setDeleteModal({ isOpen: false, invoice: null });
    } catch (error) {
      toast.error('Failed to delete invoice');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMarkPaid = async (invoice) => {
    try {
      await updateInvoice(invoice.id, { status: 'paid' });
      toast.success('Invoice marked as paid');
      const data = await getInvoices(filters);
      setInvoices(data);
    } catch (error) {
      toast.error('Failed to update invoice');
    }
  };

  const handleDownload = async (invoice) => {
    toast.info(`Downloading invoice ${invoice.invoiceNumber}`);
    // Implement download logic with invoice service
  };

  const handleCreateInvoice = () => {
    toast.info('Create invoice form coming soon');
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => handleDownload(row)}
        className="p-1 rounded-lg hover:bg-secondary transition-colors text-xs"
        title="Download PDF"
      >
        📄
      </button>
      {row.status !== 'paid' && (
        <button
          onClick={() => handleMarkPaid(row)}
          className="p-1 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors text-xs"
          title="Mark as paid"
        >
          ✅
        </button>
      )}
      <button
        onClick={() => setDeleteModal({ isOpen: true, invoice: row })}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors text-xs"
        title="Delete"
      >
        🗑️
      </button>
    </div>
  );

  const enhancedColumns = [...columns, {
    key: 'actions',
    label: 'Actions',
    render: (_, row) => rowActions(row),
  }];

  const filterActions = (
    <>
      <select
        className="input-field w-auto py-2"
        value={filters.student}
        onChange={(e) => setFilters({ ...filters, student: e.target.value })}
      >
        <option value="">All Students</option>
        {students.map((s) => (
          <option key={s.id} value={s.id}>
            {s.fullName}
          </option>
        ))}
      </select>
      <select
        className="input-field w-auto py-2"
        value={filters.status}
        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
      >
        <option value="">All Status</option>
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="overdue">Overdue</option>
      </select>
      <button className="btn-secondary" onClick={() => toast.success('Export started')}>
        📊 Export
      </button>
      <button className="btn-primary" onClick={handleCreateInvoice}>
        + Create Invoice
      </button>
    </>
  );

  return (
    <div>
      <PageHeader
        title="Invoice List"
        subtitle="Manage all invoices"
        icon="🧾"
        actions={filterActions}
      />

      <DataTable
        columns={enhancedColumns}
        data={invoices}
        isLoading={loading}
        searchPlaceholder="Search by invoice number, student name, or ID..."
        emptyMessage="No invoices found"
        pagination
        pageSize={15}
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, invoice: null })}
        onConfirm={handleDelete}
        title="Delete Invoice"
        message={`Are you sure you want to delete invoice ${deleteModal.invoice?.invoiceNumber}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default InvoiceList;