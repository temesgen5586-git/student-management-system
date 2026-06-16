/**
 * TeacherTable - Specialized table for teacher management.
 * Extends DataTable with teacher-specific columns and actions.
 * - Shows teacher name, email, department, specialization, status
 * - Color-coded status badges (active, inactive, on-leave, retired)
 * - Edit and delete actions with confirmation
 * - Export functionality
 * - Search by name, email, department, or specialization
 */
import React, { useState } from 'react';
import DataTable from './DataTable';
import { getStatusColor, getStatusLabel } from '../../utils/helpers';
import ConfirmModal from '../modals/ConfirmModal';
import toast from 'react-hot-toast';

const TeacherTable = ({
  teachers = [],
  isLoading = false,
  onEdit,
  onDelete,
  onView,
  onExport,
  onAddTeacher,
  searchable = true,
  pagination = true,
  pageSize = 10,
}) => {
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, teacher: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const columns = [
    {
      key: 'fullName',
      label: 'Teacher Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary text-foreground flex items-center justify-center text-xs font-bold">
            {value?.charAt(0) || 'T'}
          </div>
          <div>
            <p className="font-medium">{value || `${row.firstName} ${row.lastName}`}</p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'teacherId',
      label: 'Teacher ID',
      sortable: true,
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'specialization',
      label: 'Specialization',
      sortable: true,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${getStatusColor(value)}`}>
          {getStatusLabel(value) || 'Active'}
        </span>
      ),
    },
  ];

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => onView?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="View teacher"
      >
        👁️
      </button>
      <button
        onClick={() => onEdit?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="Edit teacher"
      >
        ✏️
      </button>
      <button
        onClick={() => setDeleteModal({ isOpen: true, teacher: row })}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete teacher"
      >
        🗑️
      </button>
    </div>
  );

  const handleDeleteConfirm = async () => {
    if (!deleteModal.teacher) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteModal.teacher.id);
      toast.success(`${deleteModal.teacher.fullName || 'Teacher'} deleted successfully`);
      setDeleteModal({ isOpen: false, teacher: null });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete teacher');
    } finally {
      setIsDeleting(false);
    }
  };

  const toolbarActions = (
    <>
      {onAddTeacher && (
        <button className="btn-primary" onClick={onAddTeacher}>
          + Add Teacher
        </button>
      )}
      {onExport && (
        <button className="btn-secondary" onClick={onExport}>
          📊 Export
        </button>
      )}
    </>
  );

  const enhancedColumns = [...columns];
  if (onEdit || onDelete || onView) {
    enhancedColumns.push({
      key: 'actions',
      label: 'Actions',
      render: (_, row) => rowActions(row),
    });
  }

  return (
    <>
      <DataTable
        columns={enhancedColumns}
        data={teachers}
        isLoading={isLoading}
        onRowClick={onView}
        searchable={searchable}
        pagination={pagination}
        pageSize={pageSize}
        searchPlaceholder="Search teachers by name, email, department, or specialization..."
        actions={toolbarActions}
        emptyMessage="No teachers found. Click 'Add Teacher' to create one."
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, teacher: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Teacher"
        message={`Are you sure you want to delete ${deleteModal.teacher?.fullName || 'this teacher'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isDeleting}
      />
    </>
  );
};

export default TeacherTable;