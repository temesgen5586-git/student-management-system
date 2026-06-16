/**
 * CourseTable - Specialized table for course management.
 * Extends DataTable with course-specific columns and actions.
 * - Shows course code, name, credits, department, status
 * - Color-coded status badges (active, inactive, archived)
 * - Edit and delete actions with confirmation
 * - Export functionality
 * - Search by code, name, or department
 */
import React, { useState } from 'react';
import DataTable from './DataTable';
import { getStatusColor, getStatusLabel } from '../../utils/helpers';
import ConfirmModal from '../modals/ConfirmModal';
import toast from 'react-hot-toast';

const CourseTable = ({
  courses = [],
  isLoading = false,
  onEdit,
  onDelete,
  onView,
  onExport,
  onAddCourse,
  searchable = true,
  pagination = true,
  pageSize = 10,
}) => {
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, course: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const columns = [
    {
      key: 'code',
      label: 'Course Code',
      sortable: true,
      render: (value) => <span className="font-mono font-bold text-primary">{value || '-'}</span>,
    },
    {
      key: 'name',
      label: 'Course Name',
      sortable: true,
    },
    {
      key: 'credits',
      label: 'Credits',
      sortable: true,
      render: (value) => <span className="badge badge-neutral">{value || 0}</span>,
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'prerequisites',
      label: 'Prerequisites',
      render: (value) => (value ? <span className="text-xs">{value}</span> : <span className="text-xs text-muted-foreground">None</span>),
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
        title="View course"
      >
        👁️
      </button>
      <button
        onClick={() => onEdit?.(row)}
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
        title="Edit course"
      >
        ✏️
      </button>
      <button
        onClick={() => setDeleteModal({ isOpen: true, course: row })}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete course"
      >
        🗑️
      </button>
    </div>
  );

  const handleDeleteConfirm = async () => {
    if (!deleteModal.course) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteModal.course.id);
      toast.success(`${deleteModal.course.name || 'Course'} deleted successfully`);
      setDeleteModal({ isOpen: false, course: null });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete course');
    } finally {
      setIsDeleting(false);
    }
  };

  const toolbarActions = (
    <>
      {onAddCourse && (
        <button className="btn-primary" onClick={onAddCourse}>
          + Add Course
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
        data={courses}
        isLoading={isLoading}
        onRowClick={onView}
        searchable={searchable}
        pagination={pagination}
        pageSize={pageSize}
        searchPlaceholder="Search courses by code, name, or department..."
        actions={toolbarActions}
        emptyMessage="No courses found. Click 'Add Course' to create one."
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, course: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Course"
        message={`Are you sure you want to delete ${deleteModal.course?.name || 'this course'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isDeleting}
      />
    </>
  );
};

export default CourseTable;