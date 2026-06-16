/**
 * EnrollmentTable - Specialized table for enrollment management.
 * Extends DataTable with enrollment-specific columns and actions.
 * - Shows student, course, semester, status, grade
 * - Color-coded status badges (active, completed, dropped)
 * - Grade display with color coding
 * - Edit and delete actions with confirmation
 * - Export functionality
 * - Search by student name, course, or semester
 * - Filter by status (active, completed, dropped)
 */
import React, { useState } from 'react';
import DataTable from './DataTable';
import { getStatusColor, getStatusLabel } from '../../utils/helpers';
import ConfirmModal from '../modals/ConfirmModal';
import toast from 'react-hot-toast';

const EnrollmentTable = ({
  enrollments = [],
  isLoading = false,
  onEdit,
  onDelete,
  onView,
  onExport,
  onAddEnrollment,
  searchable = true,
  pagination = true,
  pageSize = 10,
  showGrade = true,
}) => {
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, enrollment: null });
  const [isDeleting, setIsDeleting] = useState(false);

  // Grade color mapping
  const getGradeColor = (grade) => {
    if (!grade) return 'text-muted-foreground';
    const gradeMap = {
      'A+': 'text-green-600 dark:text-green-400',
      'A': 'text-green-600 dark:text-green-400',
      'A-': 'text-green-600 dark:text-green-400',
      'B+': 'text-blue-600 dark:text-blue-400',
      'B': 'text-blue-600 dark:text-blue-400',
      'B-': 'text-blue-600 dark:text-blue-400',
      'C+': 'text-yellow-600 dark:text-yellow-400',
      'C': 'text-yellow-600 dark:text-yellow-400',
      'C-': 'text-yellow-600 dark:text-yellow-400',
      'D+': 'text-orange-600 dark:text-orange-400',
      'D': 'text-orange-600 dark:text-orange-400',
      'F': 'text-red-600 dark:text-red-400',
    };
    return gradeMap[grade] || 'text-muted-foreground';
  };

  const columns = [
    {
      key: 'student',
      label: 'Student',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.fullName || value || '-'}</p>
          {value?.studentId && <p className="text-xs text-muted-foreground">ID: {value.studentId}</p>}
        </div>
      ),
    },
    {
      key: 'course',
      label: 'Course',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.name || value || '-'}</p>
          {value?.code && <p className="text-xs text-muted-foreground">{value.code}</p>}
        </div>
      ),
    },
    {
      key: 'semester',
      label: 'Semester',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'academicYear',
      label: 'Academic Year',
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
    ...(showGrade ? [{
      key: 'grade',
      label: 'Grade',
      sortable: true,
      render: (value) => (
        value ? (
          <span className={`font-bold ${getGradeColor(value)}`}>{value}</span>
        ) : (
          <span className="text-muted-foreground text-xs">Pending</span>
        )
      ),
    }] : []),
  ];

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => onView?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="View enrollment"
      >
        👁️
      </button>
      <button
        onClick={() => onEdit?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="Edit enrollment"
      >
        ✏️
      </button>
      <button
        onClick={() => setDeleteModal({ isOpen: true, enrollment: row })}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete enrollment"
      >
        🗑️
      </button>
    </div>
  );

  const handleDeleteConfirm = async () => {
    if (!deleteModal.enrollment) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteModal.enrollment.id);
      toast.success('Enrollment deleted successfully');
      setDeleteModal({ isOpen: false, enrollment: null });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete enrollment');
    } finally {
      setIsDeleting(false);
    }
  };

  const toolbarActions = (
    <>
      {onAddEnrollment && (
        <button className="btn-primary" onClick={onAddEnrollment}>
          + Enroll Student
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
        data={enrollments}
        isLoading={isLoading}
        onRowClick={onView}
        searchable={searchable}
        pagination={pagination}
        pageSize={pageSize}
        searchPlaceholder="Search by student name, course, or semester..."
        actions={toolbarActions}
        emptyMessage="No enrollments found. Click 'Enroll Student' to create one."
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, enrollment: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Enrollment"
        message={`Are you sure you want to delete this enrollment? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isDeleting}
      />
    </>
  );
};

export default EnrollmentTable;