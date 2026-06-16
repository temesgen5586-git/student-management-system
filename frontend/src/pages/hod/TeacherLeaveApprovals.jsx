/**
 * TeacherLeaveApprovals - HOD can approve or reject teacher leave requests.
 * - List all leave requests from teachers in the department
 * - View request details (dates, reason, type)
 * - Approve or reject requests with comments
 * - Filter by status (pending, approved, rejected)
 * - Search by teacher name
 * - View leave balance for teachers
 * - Bulk approval option
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getLeaves, approveLeave } from '../../services/leaveService';
import { getTeachers } from '../../services/teacherService';
import toast from 'react-hot-toast';

const TeacherLeaveApprovals = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState({ isOpen: false, leave: null, action: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [comment, setComment] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');

  const columns = [
    {
      key: 'teacher',
      label: 'Teacher',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.fullName || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.email}</p>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      sortable: true,
      render: (value) => (
        <span className="badge badge-info capitalize">{value || 'Annual'}</span>
      ),
    },
    {
      key: 'from',
      label: 'From',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'to',
      label: 'To',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'days',
      label: 'Days',
      render: (value) => <span className="font-medium">{value || 0}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'pending' ? 'badge-warning' : value === 'approved' ? 'badge-success' : 'badge-danger'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leavesData, teachersData] = await Promise.all([
          getLeaves({
            department: user.departmentId,
            status: statusFilter || undefined,
          }),
          getTeachers({ department: user.departmentId }),
        ]);
        setLeaves(leavesData);
        setTeachers(teachersData);
      } catch (error) {
        toast.error('Failed to load leave requests');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.departmentId, statusFilter]);

  const handleAction = (leave, action) => {
    setActionModal({ isOpen: true, leave, action });
    setComment('');
  };

  const confirmAction = async () => {
    if (!actionModal.leave) return;
    setIsProcessing(true);
    try {
      await approveLeave(actionModal.leave.id, actionModal.action, comment);
      toast.success(`Leave request ${actionModal.action}`);
      const data = await getLeaves({
        department: user.departmentId,
        status: statusFilter || undefined,
      });
      setLeaves(data);
      setActionModal({ isOpen: false, leave: null, action: '' });
    } catch (error) {
      toast.error('Failed to process request');
    } finally {
      setIsProcessing(false);
    }
  };

  const rowActions = (row) => {
    if (row.status === 'pending') {
      return (
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleAction(row, 'approved')}
            className="p-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors text-sm"
          >
            ✅ Approve
          </button>
          <button
            onClick={() => handleAction(row, 'rejected')}
            className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-sm"
          >
            ❌ Reject
          </button>
        </div>
      );
    }
    return <span className="text-xs text-muted-foreground">{row.status}</span>;
  };

  const enhancedColumns = [...columns, {
    key: 'actions',
    label: 'Actions',
    render: (_, row) => rowActions(row),
  }];

  return (
    <div>
      <PageHeader
        title="Teacher Leave Approvals"
        subtitle="Approve or reject leave requests from teachers"
        icon="✅"
        actions={
          <select
            className="input-field w-auto py-2"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={leaves}
        isLoading={loading}
        searchPlaceholder="Search by teacher name..."
        emptyMessage={statusFilter === 'pending' ? 'No pending leave requests' : 'No leave requests found'}
        pagination
        pageSize={10}
      />

      <ConfirmModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ isOpen: false, leave: null, action: '' })}
        onConfirm={confirmAction}
        title={actionModal.action === 'approved' ? 'Approve Leave Request' : 'Reject Leave Request'}
        message={
          actionModal.action === 'approved'
            ? `Are you sure you want to approve ${actionModal.leave?.teacher?.fullName || 'this teacher'}'s leave request from ${new Date(actionModal.leave?.from).toLocaleDateString()} to ${new Date(actionModal.leave?.to).toLocaleDateString()}?`
            : `Are you sure you want to reject ${actionModal.leave?.teacher?.fullName || 'this teacher'}'s leave request?`
        }
        confirmText={actionModal.action === 'approved' ? 'Approve' : 'Reject'}
        type={actionModal.action === 'approved' ? 'success' : 'danger'}
        isLoading={isProcessing}
      >
        <div className="mt-4">
          <label className="block text-sm font-medium mb-1">Comment (optional)</label>
          <textarea
            className="input-field"
            rows="2"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
          />
        </div>
      </ConfirmModal>
    </div>
  );
};

export default TeacherLeaveApprovals;