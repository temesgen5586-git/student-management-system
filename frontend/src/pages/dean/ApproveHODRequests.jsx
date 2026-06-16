/**
 * ApproveHODRequests - Dean can approve or reject HOD applications.
 * - Lists pending HOD appointment requests
 * - Shows teacher details, department, request date
 * - View teacher profile before approval
 * - Approve or reject with optional comment
 * - Batch approval option
 * - History of approved/rejected requests
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getHODRequests, approveHODRequest, rejectHODRequest } from '../../services/hodService';
import toast from 'react-hot-toast';

const ApproveHODRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalAction, setModalAction] = useState(null); // 'approve' or 'reject'
  const [comment, setComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [filter, setFilter] = useState('pending'); // pending, approved, rejected, all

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
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'requestDate',
      label: 'Request Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'experience',
      label: 'Experience',
      render: (value) => <span className="badge badge-neutral">{value || 0} years</span>,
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
    const fetchRequests = async () => {
      try {
        const data = await getHODRequests({ status: filter === 'all' ? undefined : filter });
        setRequests(data);
      } catch (error) {
        toast.error('Failed to load HOD requests');
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, [filter]);

  const handleAction = (request, action) => {
    setSelectedRequest(request);
    setModalAction(action);
    setComment('');
  };

  const confirmAction = async () => {
    if (!selectedRequest) return;
    setIsProcessing(true);
    try {
      if (modalAction === 'approve') {
        await approveHODRequest(selectedRequest.id, comment);
        toast.success(`${selectedRequest.teacher?.fullName || 'Teacher'} approved as HOD`);
      } else {
        await rejectHODRequest(selectedRequest.id, comment);
        toast.success('Request rejected');
      }
      // Refresh list
      const data = await getHODRequests({ status: filter === 'all' ? undefined : filter });
      setRequests(data);
      setModalAction(null);
      setSelectedRequest(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const getModalTitle = () => {
    if (modalAction === 'approve') return 'Approve HOD Appointment';
    return 'Reject HOD Appointment';
  };

  const getModalMessage = () => {
    if (!selectedRequest) return '';
    if (modalAction === 'approve') {
      return `Are you sure you want to approve ${selectedRequest.teacher?.fullName || 'this teacher'} as the Head of Department for ${selectedRequest.department}?`;
    }
    return `Are you sure you want to reject ${selectedRequest.teacher?.fullName || 'this teacher'}'s HOD appointment request?`;
  };

  const getModalType = () => {
    return modalAction === 'approve' ? 'success' : 'danger';
  };

  const getModalConfirmText = () => {
    return modalAction === 'approve' ? 'Approve' : 'Reject';
  };

  const rowActions = (row) => {
    if (row.status === 'pending') {
      return (
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleAction(row, 'approve')}
            className="p-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors text-sm"
          >
            ✅ Approve
          </button>
          <button
            onClick={() => handleAction(row, 'reject')}
            className="p-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-sm"
          >
            ❌ Reject
          </button>
        </div>
      );
    }
    return <span className="text-xs text-muted-foreground">Processed</span>;
  };

  const enhancedColumns = [
    ...columns,
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => rowActions(row),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Approve HOD Requests"
        subtitle="Review and approve Head of Department appointments"
        icon="✅"
        actions={
          <select
            className="input-field w-auto py-2"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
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
        data={requests}
        isLoading={loading}
        searchPlaceholder="Search by teacher name or department..."
        emptyMessage={filter === 'pending' ? 'No pending HOD requests' : 'No requests found'}
      />

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={!!modalAction}
        onClose={() => {
          setModalAction(null);
          setSelectedRequest(null);
        }}
        onConfirm={confirmAction}
        title={getModalTitle()}
        message={getModalMessage()}
        confirmText={getModalConfirmText()}
        type={getModalType()}
        isLoading={isProcessing}
      >
        {/* Additional comment input for the modal */}
        <div className="mt-4">
          <label className="block text-sm font-medium mb-1">Comment (optional)</label>
          <textarea
            className="input-field"
            rows="2"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment for this decision..."
          />
        </div>
      </ConfirmModal>
    </div>
  );
};

export default ApproveHODRequests;