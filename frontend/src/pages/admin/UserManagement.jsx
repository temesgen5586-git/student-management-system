import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getUsers, deleteUser, createUser, updateUser } from '../../services/userService';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, userId: null });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const columns = [
    { key: 'fullName', label: 'Full Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', render: (v) => <span className="badge badge-info">{v}</span> },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async () => {
    try {
      await deleteUser(deleteDialog.userId);
      toast.success('User deleted');
      fetchUsers();
    } catch (error) {
      toast.error('Delete failed');
    } finally {
      setDeleteDialog({ open: false, userId: null });
    }
  };

  const onSubmit = async (data) => {
    try {
      if (editingUser) {
        await updateUser(editingUser.id, data);
        toast.success('User updated');
      } else {
        await createUser(data);
        toast.success('User created');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const openEdit = (user) => {
    setEditingUser(user);
    reset(user);
    setModalOpen(true);
  };

  return (
    <div>
      <PageHeader title="User Management" subtitle="Manage system users" icon="👥" actions={<button className="btn-primary" onClick={() => { setEditingUser(null); reset({}); setModalOpen(true); }}>+ Add User</button>} />
      <DataTable columns={columns} data={users} isLoading={loading} onRowClick={openEdit} actions={<button className="btn-secondary text-sm">📊 Export</button>} />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">{editingUser ? 'Edit User' : 'Add New User'}</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name *</label>
                <input {...register('fullName', { required: true })} className="input-field" placeholder="John Doe" />
                {errors.fullName && <p className="text-destructive text-xs">Required</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input {...register('email', { required: true, pattern: /^\S+@\S+$/i })} className="input-field" placeholder="john@example.com" />
                {errors.email && <p className="text-destructive text-xs">Valid email required</p>}
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-sm font-medium mb-1">Password *</label>
                  <input type="password" {...register('password', { required: !editingUser, minLength: 6 })} className="input-field" placeholder="••••••••" />
                  {errors.password && <p className="text-destructive text-xs">Min 6 chars</p>}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select {...register('role')} className="input-field">
                  <option value="admin">Admin</option>
                  <option value="dean">Dean</option>
                  <option value="hod">HOD</option>
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                  <option value="finance">Finance</option>
                  <option value="hr">HR</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editingUser ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, userId: null })} onConfirm={handleDelete} title="Delete User" message="Are you sure? This cannot be undone." confirmText="Delete" type="danger" />
    </div>
  );
};

export default UserManagement;