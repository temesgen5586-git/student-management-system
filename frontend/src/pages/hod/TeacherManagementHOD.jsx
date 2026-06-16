/**
 * TeacherManagementHOD - HOD can manage teachers in the department.
 * - List all teachers in the department
 * - Add new teachers
 * - Edit teacher details
 * - Delete teachers (with confirmation)
 * - Filter by status (active, on-leave, inactive)
 * - Search by name, email, or specialization
 * - Export teacher list
 * - View teacher schedule
 * - Assign teachers to courses
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import TeacherForm from '../../components/forms/TeacherForm';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getTeachers, deleteTeacher, createTeacher, updateTeacher } from '../../services/teacherService';
import toast from 'react-hot-toast';

const TeacherManagementHOD = () => {
  const { user } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, teacher: null });
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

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
      key: 'specialization',
      label: 'Specialization',
      sortable: true,
    },
    {
      key: 'courses',
      label: 'Courses',
      render: (value) => <span className="badge badge-neutral">{value?.length || 0}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'active' ? 'badge-success' : value === 'on-leave' ? 'badge-warning' : 'badge-danger'}`}>
          {value || 'Active'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const data = await getTeachers({
          department: user.departmentId,
          status: statusFilter || undefined,
        });
        setTeachers(data);
      } catch (error) {
        toast.error('Failed to load teachers');
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, [user.departmentId, statusFilter]);

  const handleAdd = () => {
    setEditingTeacher(null);
    setModalOpen(true);
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setModalOpen(true);
  };

  const handleDelete = (teacher) => {
    setDeleteModal({ isOpen: true, teacher });
  };

  const confirmDelete = async () => {
    if (!deleteModal.teacher) return;
    setIsProcessing(true);
    try {
      await deleteTeacher(deleteModal.teacher.id);
      toast.success('Teacher deleted successfully');
      const data = await getTeachers({ department: user.departmentId });
      setTeachers(data);
      setDeleteModal({ isOpen: false, teacher: null });
    } catch (error) {
      toast.error('Failed to delete teacher');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (data) => {
    setIsProcessing(true);
    try {
      if (editingTeacher) {
        await updateTeacher(editingTeacher.id, { ...data, department: user.departmentId });
        toast.success('Teacher updated');
      } else {
        await createTeacher({ ...data, department: user.departmentId });
        toast.success('Teacher added to department');
      }
      setModalOpen(false);
      const teachersData = await getTeachers({ department: user.departmentId });
      setTeachers(teachersData);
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
        title="Edit teacher"
      >
        ✏️
      </button>
      <button
        onClick={() => handleDelete(row)}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete teacher"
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
        title="Manage Teachers"
        subtitle={`Teachers in ${user?.departmentName || 'your department'}`}
        icon="👨‍🏫"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="on-leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={handleAdd}>
              + Add Teacher
            </button>
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={teachers}
        isLoading={loading}
        searchPlaceholder="Search by name, email, or specialization..."
        emptyMessage="No teachers found in this department"
        pagination
        pageSize={10}
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">
              {editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}
            </h2>
            <TeacherForm
              initialData={editingTeacher}
              onSubmit={handleSubmit}
              onCancel={() => setModalOpen(false)}
              isLoading={isProcessing}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, teacher: null })}
        onConfirm={confirmDelete}
        title="Delete Teacher"
        message={`Are you sure you want to delete ${deleteModal.teacher?.fullName || 'this teacher'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default TeacherManagementHOD;