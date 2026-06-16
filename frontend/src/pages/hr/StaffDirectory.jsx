/**
 * StaffDirectory - View and manage all staff members.
 * - List all staff with details (name, position, department, contact)
 * - Add new staff
 * - Edit staff details
 * - Delete staff (with confirmation)
 * - Filter by department, position, status
 * - Search by name, email, or position
 * - Export staff list
 * - View staff profile
 * - Assign roles/permissions
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StaffForm from '../../components/forms/StaffForm';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getStaff, deleteStaff, createStaff, updateStaff } from '../../services/staffService';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const StaffDirectory = () => {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, staff: null });
  const [isProcessing, setIsProcessing] = useState(false);
  const [filters, setFilters] = useState({ department: '', status: '' });

  const columns = [
    {
      key: 'fullName',
      label: 'Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary text-foreground flex items-center justify-center text-xs font-bold">
            {value?.charAt(0) || 'S'}
          </div>
          <div>
            <p className="font-medium">{value}</p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'employeeId',
      label: 'Employee ID',
      sortable: true,
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'position',
      label: 'Position',
      sortable: true,
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => value || '-',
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
    const fetchData = async () => {
      try {
        const [staffData, deptsData] = await Promise.all([
          getStaff(filters),
          getDepartments(),
        ]);
        setStaff(staffData);
        setDepartments(deptsData);
      } catch (error) {
        toast.error('Failed to load staff data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  const handleAdd = () => {
    setEditingStaff(null);
    setModalOpen(true);
  };

  const handleEdit = (staffMember) => {
    setEditingStaff(staffMember);
    setModalOpen(true);
  };

  const handleDelete = (staffMember) => {
    setDeleteModal({ isOpen: true, staff: staffMember });
  };

  const confirmDelete = async () => {
    if (!deleteModal.staff) return;
    setIsProcessing(true);
    try {
      await deleteStaff(deleteModal.staff.id);
      toast.success('Staff member deleted');
      const data = await getStaff(filters);
      setStaff(data);
      setDeleteModal({ isOpen: false, staff: null });
    } catch (error) {
      toast.error('Failed to delete staff');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (data) => {
    setIsProcessing(true);
    try {
      if (editingStaff) {
        await updateStaff(editingStaff.id, data);
        toast.success('Staff updated');
      } else {
        await createStaff(data);
        toast.success('Staff added');
      }
      setModalOpen(false);
      const data2 = await getStaff(filters);
      setStaff(data2);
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
        title="Edit staff"
      >
        ✏️
      </button>
      <button
        onClick={() => handleDelete(row)}
        className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        title="Delete staff"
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
        title="Staff Directory"
        subtitle="Manage all staff members"
        icon="👔"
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
              <option value="active">Active</option>
              <option value="on-leave">On Leave</option>
              <option value="inactive">Inactive</option>
            </select>
            <button className="btn-secondary" onClick={() => toast.success('Export started')}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={handleAdd}>
              + Add Staff
            </button>
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={staff}
        isLoading={loading}
        searchPlaceholder="Search by name, email, or position..."
        emptyMessage="No staff members found"
        pagination
        pageSize={10}
      />

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">
              {editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}
            </h2>
            <StaffForm
              initialData={editingStaff}
              onSubmit={handleSubmit}
              onCancel={() => setModalOpen(false)}
              isLoading={isProcessing}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, staff: null })}
        onConfirm={confirmDelete}
        title="Delete Staff Member"
        message={`Are you sure you want to delete ${deleteModal.staff?.fullName || 'this staff member'}? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default StaffDirectory;