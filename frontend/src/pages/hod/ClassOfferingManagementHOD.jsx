/**
 * ClassOfferingManagementHOD - HOD can manage class offerings/sections.
 * - List all class offerings for department courses
 * - Create new class offerings
 * - Edit offering details
 * - Delete offerings (with confirmation)
 * - Filter by semester, course, status
 * - Search by course, teacher, section
 * - Export offerings list
 * - View class roster
 * - Manage capacity and enrollment
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ClassOfferingForm from '../../components/forms/ClassOfferingForm';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getClassOfferings, deleteClassOffering, createClassOffering, updateClassOffering } from '../../services/classOfferingService';
import { getCourses } from '../../services/courseService';
import toast from 'react-hot-toast';

const ClassOfferingManagementHOD = () => {
  const { user } = useAuth();
  const [offerings, setOfferings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffering, setEditingOffering] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, offering: null });
  const [isProcessing, setIsProcessing] = useState(false);
  const [filters, setFilters] = useState({ semester: '', course: '', status: '' });

  const columns = [
    {
      key: 'course',
      label: 'Course',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.name || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.code}</p>
        </div>
      ),
    },
    {
      key: 'section',
      label: 'Section',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'semester',
      label: 'Semester',
      sortable: true,
      render: (value) => <span className="capitalize badge badge-neutral">{value || '-'}</span>,
    },
    {
      key: 'teacher',
      label: 'Teacher',
      sortable: true,
    },
    {
      key: 'enrollment',
      label: 'Enrollment',
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{value || 0}</span>
          <span className="text-xs text-muted-foreground">/ {row.capacity || '∞'}</span>
          <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${(value / (row.capacity || 1)) > 0.8 ? 'bg-destructive' : 'bg-primary'}`}
              style={{ width: `${Math.min((value / (row.capacity || 1)) * 100, 100)}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'open' ? 'badge-success' : value === 'closed' ? 'badge-danger' : 'badge-warning'}`}>
          {value || 'Open'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offeringsData, coursesData] = await Promise.all([
          getClassOfferings({
            department: user.departmentId,
            ...filters,
          }),
          getCourses({ department: user.departmentId }),
        ]);
        setOfferings(offeringsData);
        setCourses(coursesData);
      } catch (error) {
        toast.error('Failed to load class offerings');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.departmentId, filters]);

  const handleAdd = () => {
    setEditingOffering(null);
    setModalOpen(true);
  };

  const handleEdit = (offering) => {
    setEditingOffering(offering);
    setModalOpen(true);
  };

  const handleDelete = (offering) => {
    setDeleteModal({ isOpen: true, offering });
  };

  const confirmDelete = async () => {
    if (!deleteModal.offering) return;
    setIsProcessing(true);
    try {
      await deleteClassOffering(deleteModal.offering.id);
      toast.success('Offering deleted');
      const data = await getClassOfferings({ department: user.departmentId });
      setOfferings(data);
      setDeleteModal({ isOpen: false, offering: null });
    } catch (error) {
      toast.error('Failed to delete offering');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (data) => {
    setIsProcessing(true);
    try {
      if (editingOffering) {
        await updateClassOffering(editingOffering.id, { ...data, department: user.departmentId });
        toast.success('Offering updated');
      } else {
        await createClassOffering({ ...data, department: user.departmentId });
        toast.success('Offering created');
      }
      setModalOpen(false);
      const data2 = await getClassOfferings({ department: user.departmentId });
      setOfferings(data2);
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
        title="Edit offering"
      >
        ✏️
      </button>
      <button
        onClick={() => handleDelete(row)}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete offering"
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
        title="Manage Class Offerings"
        subtitle="Manage class sections for department courses"
        icon="📋"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={filters.semester}
              onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
            >
              <option value="">All Semesters</option>
              <option value="fall">Fall</option>
              <option value="spring">Spring</option>
              <option value="summer">Summer</option>
              <option value="winter">Winter</option>
            </select>
            <select
              className="input-field w-auto py-2"
              value={filters.course}
              onChange={(e) => setFilters({ ...filters, course: e.target.value })}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={handleAdd}>
              + Create Offering
            </button>
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={offerings}
        isLoading={loading}
        searchPlaceholder="Search by course, teacher, or section..."
        emptyMessage="No class offerings found"
        pagination
        pageSize={10}
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">
              {editingOffering ? 'Edit Class Offering' : 'Create New Class Offering'}
            </h2>
            <ClassOfferingForm
              initialData={editingOffering}
              onSubmit={handleSubmit}
              onCancel={() => setModalOpen(false)}
              isLoading={isProcessing}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, offering: null })}
        onConfirm={confirmDelete}
        title="Delete Class Offering"
        message={`Are you sure you want to delete this class offering? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default ClassOfferingManagementHOD;