/**
 * StudentTable - Specialized table for student management.
 * Extends DataTable with student-specific columns and actions.
 * - Shows student name, email, department, program, status
 * - Color-coded status badges (active, inactive, graduated)
 * - Edit and delete actions with confirmation
 * - Export functionality
 * - Search by name, email, or department
 * - Pagination with customizable page size
 */
import React, { useState } from 'react';
import DataTable from './DataTable';
import { getStatusColor, getStatusLabel } from '../../utils/helpers';
import ConfirmModal from '../modals/ConfirmModal';
import toast from 'react-hot-toast';

const StudentTable = ({
  students = [],
  isLoading = false,
  onEdit,
  onDelete,
  onView,
  onExport,
  onAddStudent,
  searchable = true,
  pagination = true,
  pageSize = 10,
}) => {
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, student: null });
  const [isDeleting, setIsDeleting] = useState(false);

  // Column definitions
  const columns = [
    {
      key: 'fullName',
      label: 'Student Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
            {value?.charAt(0) || 'S'}
          </div>
          <div>
            <p className="font-medium">{value || `${row.firstName} ${row.lastName}`}</p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'studentId',
      label: 'Student ID',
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
      key: 'program',
      label: 'Program',
      sortable: true,
    },
    {
      key: 'academicYear',
      label: 'Year',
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

  // Action buttons for each row
  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => onView?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="View student"
      >
        👁️
      </button>
      <button
        onClick={() => onEdit?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="Edit student"
      >
        ✏️
      </button>
      <button
        onClick={() => setDeleteModal({ isOpen: true, student: row })}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete student"
      >
        🗑️
      </button>
    </div>
  );

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteModal.student) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteModal.student.id);
      toast.success(`${deleteModal.student.fullName || 'Student'} deleted successfully`);
      setDeleteModal({ isOpen: false, student: null });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete student');
    } finally {
      setIsDeleting(false);
    }
  };

  // Custom actions toolbar
  const toolbarActions = (
    <>
      {onAddStudent && (
        <button className="btn-primary" onClick={onAddStudent}>
          + Add Student
        </button>
      )}
      {onExport && (
        <button className="btn-secondary" onClick={onExport}>
          📊 Export
        </button>
      )}
    </>
  );

  // Wrap rows with actions when onEdit/onDelete provided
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
        data={students}
        isLoading={isLoading}
        onRowClick={onView}
        searchable={searchable}
        pagination={pagination}
        pageSize={pageSize}
        searchPlaceholder="Search students by name, email, or department..."
        actions={toolbarActions}
        emptyMessage="No students found. Click 'Add Student' to create one."
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, student: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Student"
        message={`Are you sure you want to delete ${deleteModal.student?.fullName || 'this student'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isDeleting}
      />
    </>
  );
};

export default StudentTable;