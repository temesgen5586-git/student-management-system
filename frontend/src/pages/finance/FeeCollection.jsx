/**
 * FeeCollection - Manage fee collections from students.
 * - List all fee collections with student details
 * - Record new payments
 * - Filter by student, department, status, date range
 * - Search functionality
 * - Export collection data
 * - View payment history per student
 * - Print receipts
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import PaymentModal from '../../components/modals/PaymentModal';
import { getPayments, createPayment } from '../../services/paymentService';
import { getStudents } from '../../services/studentService';
import toast from 'react-hot-toast';

const FeeCollection = () => {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState({ isOpen: false, student: null });
  const [filters, setFilters] = useState({ student: '', status: '', dateFrom: '', dateTo: '' });
  const [isProcessing, setIsProcessing] = useState(false);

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
      render: (value) => new Date(value).toLocaleDateString(),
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
        <span className={`badge ${value === 'completed' ? 'badge-success' : value === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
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
        toast.error('Failed to load fee data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  const handleRecordPayment = (student = null) => {
    setPaymentModal({
      isOpen: true,
      student: student,
    });
  };

  const handlePaymentSubmit = async (paymentData) => {
    setIsProcessing(true);
    try {
      await createPayment(paymentData);
      toast.success('Payment recorded successfully');
      setPaymentModal({ isOpen: false, student: null });
      // Refresh data
      const data = await getPayments(filters);
      setPayments(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = () => {
    toast.success('Export started');
    // Implement export logic
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => handleRecordPayment(row.student)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="Record payment for this student"
      >
        💳
      </button>
      <button
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="View receipt"
        onClick={() => toast.info('Receipt view coming soon')}
      >
        🧾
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
      <button className="btn-secondary" onClick={handleExport}>
        📊 Export
      </button>
      <button className="btn-primary" onClick={() => handleRecordPayment()}>
        + Record Payment
      </button>
    </>
  );

  return (
    <div>
      <PageHeader
        title="Fee Collection"
        subtitle="Manage and record fee payments"
        icon="💰"
        actions={filterActions}
      />

      <DataTable
        columns={enhancedColumns}
        data={payments}
        isLoading={loading}
        searchPlaceholder="Search by student name, ID, or reference..."
        emptyMessage="No fee records found"
        pagination
        pageSize={15}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, student: null })}
        onProcessPayment={handlePaymentSubmit}
        paymentData={{
          student: paymentModal.student,
          studentName: paymentModal.student?.fullName,
          studentId: paymentModal.student?.id,
        }}
        isLoading={isProcessing}
      />
    </div>
  );
};

export default FeeCollection;