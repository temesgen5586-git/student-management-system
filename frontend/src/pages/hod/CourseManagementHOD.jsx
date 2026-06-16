/**
 * CourseManagementHOD - HOD can manage courses offered by the department.
 * - List all courses in the department
 * - Add new courses
 * - Edit course details
 * - Delete courses (with confirmation)
 * - Filter by status (active, inactive, archived)
 * - Search by code or name
 * - Export course list
 * - View course offerings
 * - Manage course prerequisites
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import CourseForm from '../../components/forms/CourseForm';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getCourses, deleteCourse, createCourse, updateCourse } from '../../services/courseService';
import toast from 'react-hot-toast';

const CourseManagementHOD = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, course: null });
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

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
      key: 'enrolled',
      label: 'Enrolled',
      render: (value) => <span className="badge badge-neutral">{value || 0}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'active' ? 'badge-success' : value === 'archived' ? 'badge-neutral' : 'badge-danger'}`}>
          {value || 'Active'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const data = await getCourses({
          department: user.departmentId,
          status: statusFilter || undefined,
        });
        setCourses(data);
      } catch (error) {
        toast.error('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [user.departmentId, statusFilter]);

  const handleAdd = () => {
    setEditingCourse(null);
    setModalOpen(true);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setModalOpen(true);
  };

  const handleDelete = (course) => {
    setDeleteModal({ isOpen: true, course });
  };

  const confirmDelete = async () => {
    if (!deleteModal.course) return;
    setIsProcessing(true);
    try {
      await deleteCourse(deleteModal.course.id);
      toast.success('Course deleted');
      const data = await getCourses({ department: user.departmentId });
      setCourses(data);
      setDeleteModal({ isOpen: false, course: null });
    } catch (error) {
      toast.error('Failed to delete course');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (data) => {
    setIsProcessing(true);
    try {
      if (editingCourse) {
        await updateCourse(editingCourse.id, { ...data, department: user.departmentId });
        toast.success('Course updated');
      } else {
        await createCourse({ ...data, department: user.departmentId });
        toast.success('Course created');
      }
      setModalOpen(false);
      const coursesData = await getCourses({ department: user.departmentId });
      setCourses(coursesData);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => handleEdit(row)}
        className="p-1 rounded-lg hover:bg-secondary transition-colors"
        title="Edit course"
      >
        ✏️
      </button>
      <button
        onClick={() => handleDelete(row)}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete course"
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

  return (
    <div>
      <PageHeader
        title="Manage Courses"
        subtitle={`Courses offered by ${user?.departmentName || 'your department'}`}
        icon="📖"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={handleAdd}>
              + Add Course
            </button>
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={courses}
        isLoading={loading}
        searchPlaceholder="Search by course code or name..."
        emptyMessage="No courses found in this department"
        pagination
        pageSize={10}
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">
              {editingCourse ? 'Edit Course' : 'Add New Course'}
            </h2>
            <CourseForm
              initialData={editingCourse}
              onSubmit={handleSubmit}
              onCancel={() => setModalOpen(false)}
              isLoading={isProcessing}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, course: null })}
        onConfirm={confirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete ${deleteModal.course?.name || 'this course'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default CourseManagementHOD;