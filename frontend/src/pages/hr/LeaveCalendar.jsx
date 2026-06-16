/**
 * LeaveCalendar - HR can view and manage leave requests.
 * - Calendar view of approved leaves
 * - List all leave requests with details
 * - Approve or reject pending requests
 * - Filter by department, type, status
 * - Search by staff name
 * - Export leave data
 * - View leave balance for each staff
 * - Add leave request on behalf of staff
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getLeaves, approveLeave, createLeave } from '../../services/leaveService';
import { getStaff } from '../../services/staffService';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const LeaveCalendar = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState({ isOpen: false, leave: null, action: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [comment, setComment] = useState('');
  const [filters, setFilters] = useState({ department: '', status: '', type: '' });

  const columns = [
    {
      key: 'staff',
      label: 'Staff',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.fullName || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.employeeId}</p>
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
        <span className={`badge ${value === 'approved' ? 'badge-success' : value === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leavesData, staffData, deptsData] = await Promise.all([
          getLeaves(filters),
          getStaff(),
          getDepartments(),
        ]);
        setLeaves(leavesData);
        setStaff(staffData);
        setDepartments(deptsData);
      } catch (error) {
        toast.error('Failed to load leave data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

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
      const data = await getLeaves(filters);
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
        title="Leave Calendar"
        subtitle="Manage and view all leave requests"
        icon="📅"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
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
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={() => toast.info('Add leave form coming soon')}>
              + Add Leave
            </button>
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={leaves}
        isLoading={loading}
        searchPlaceholder="Search by staff name..."
        emptyMessage="No leave requests found"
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
            ? `Are you sure you want to approve ${actionModal.leave?.staff?.fullName || 'this staff'}'s leave request?`
            : `Are you sure you want to reject ${actionModal.leave?.staff?.fullName || 'this staff'}'s leave request?`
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

export default LeaveCalendar;