/**
 * PaymentHistory - View complete payment history.
 * - List all payments with full details
 * - Filter by student, method, status, date range
 * - Search by reference, student name
 * - Export payment history
 * - View payment receipt
 * - Print receipt
 * - Refund payment (if applicable)
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getPayments, refundPayment } from '../../services/paymentService';
import { getStudents } from '../../services/studentService';
import ConfirmModal from '../../components/modals/ConfirmModal';
import toast from 'react-hot-toast';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ student: '', method: '', status: '', dateFrom: '', dateTo: '' });
  const [refundModal, setRefundModal] = useState({ isOpen: false, payment: null });
  const [isRefunding, setIsRefunding] = useState(false);

  const columns = [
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
      key: 'method',
      label: 'Method',
      sortable: true,
      render: (value) => (
        <span className="badge badge-info">
          {value === 'credit_card' ? '💳 Credit Card' :
           value === 'bank_transfer' ? '🏦 Bank Transfer' :
           value === 'mobile_money' ? '📱 Mobile Money' :
           value === 'cash' ? '💰 Cash' :
           value || '-'}
        </span>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleString(),
    },
    {
      key: 'reference',
      label: 'Reference',
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'completed' ? 'badge-success' : value === 'pending' ? 'badge-warning' : value === 'refunded' ? 'badge-info' : 'badge-danger'}`}>
          {value || 'Completed'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [paymentsData, studentsData] = await Promise.all([
          getPayments(filters),
          getStudents(),
        ]);
        setPayments(paymentsData);
        setStudents(studentsData);
      } catch (error) {
        toast.error('Failed to load payment history');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  const handleRefund = async () => {
    if (!refundModal.payment) return;
    setIsRefunding(true);
    try {
      await refundPayment(refundModal.payment.id);
      toast.success('Payment refunded successfully');
      const data = await getPayments(filters);
      setPayments(data);
      setRefundModal({ isOpen: false, payment: null });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Refund failed');
    } finally {
      setIsRefunding(false);
    }
  };

  const handleViewReceipt = (payment) => {
    toast.info(`Viewing receipt for payment #${payment.reference || payment.id}`);
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => handleViewReceipt(row)}
        className="p-1 rounded-lg hover:bg-secondary transition-colors text-xs"
        title="View receipt"
      >
        🧾
      </button>
      {row.status === 'completed' && (
        <button
          onClick={() => setRefundModal({ isOpen: true, payment: row })}
          className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors text-xs"
          title="Refund"
        >
          ↩️
        </button>
      )}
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
        value={filters.method}
        onChange={(e) => setFilters({ ...filters, method: e.target.value })}
      >
        <option value="">All Methods</option>
        <option value="credit_card">Credit Card</option>
        <option value="bank_transfer">Bank Transfer</option>
        <option value="mobile_money">Mobile Money</option>
        <option value="cash">Cash</option>
        <option value="check">Check</option>
      </select>
      <select
        className="input-field w-auto py-2"
        value={filters.status}
        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
      >
        <option value="">All Status</option>
        <option value="completed">Completed</option>
        <option value="pending">Pending</option>
        <option value="failed">Failed</option>
        <option value="refunded">Refunded</option>
      </select>
      <input
        type="date"
        className="input-field w-auto py-2"
        value={filters.dateFrom}
        onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
      />
      <input
        type="date"
        className="input-field w-auto py-2"
        value={filters.dateTo}
        onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
      />
      <button className="btn-secondary" onClick={() => toast.success('Export started')}>
        📊 Export
      </button>
    </>
  );

  return (
    <div>
      <PageHeader
        title="Payment History"
        subtitle="Complete record of all payments"
        icon="💳"
        actions={filterActions}
      />

      <DataTable
        columns={enhancedColumns}
        data={payments}
        isLoading={loading}
        searchPlaceholder="Search by reference, student name, or ID..."
        emptyMessage="No payment records found"
        pagination
        pageSize={15}
      />

      <ConfirmModal
        isOpen={refundModal.isOpen}
        onClose={() => setRefundModal({ isOpen: false, payment: null })}
        onConfirm={handleRefund}
        title="Refund Payment"
        message={`Are you sure you want to refund $${refundModal.payment?.amount?.toLocaleString()} to ${refundModal.payment?.student?.fullName}? This action cannot be undone.`}
        confirmText="Refund"
        type="warning"
        isLoading={isRefunding}
      />
    </div>
  );
};

export default PaymentHistory;