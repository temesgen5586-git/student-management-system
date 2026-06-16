import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getStudents, deleteStudent, createStudent, updateStudent } from '../../services/studentService';
import StudentForm from '../../components/forms/StudentForm';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import toast from 'react-hot-toast';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, student: null });

  const columns = [
    { key: 'firstName', label: 'First Name', sortable: true },
    { key: 'lastName', label: 'Last Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'department', label: 'Department' },
    { key: 'program', label: 'Program' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'active' ? 'badge-success' : 'badge-danger'}`}>{v || 'Active'}</span> },
  ];

  const fetchStudents = async () => {
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const handleDelete = async () => {
    try {
      await deleteStudent(deleteDialog.student.id);
      toast.success('Student deleted');
      fetchStudents();
    } catch (error) {
      toast.error('Delete failed');
    } finally {
      setDeleteDialog({ open: false, student: null });
    }
  };

  const handleSubmit = async (data) => {
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, data);
        toast.success('Student updated');
      } else {
        await createStudent(data);
        toast.success('Student created');
      }
      setModalOpen(false);
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div>
      <PageHeader title="Student Management" subtitle="Manage all students" icon="🎓" actions={<button className="btn-primary" onClick={() => { setEditingStudent(null); setModalOpen(true); }}>+ Add Student</button>} />
      <DataTable columns={columns} data={students} isLoading={loading} onRowClick={(row) => { setEditingStudent(row); setModalOpen(true); }} actions={<button className="btn-secondary text-sm">📊 Export</button>} />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 border border-border">
            <h2 className="text-xl font-bold mb-4">{editingStudent ? 'Edit Student' : 'Add New Student'}</h2>
            <StudentForm initialData={editingStudent} onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} />
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, student: null })} onConfirm={handleDelete} title="Delete Student" message={`Delete ${deleteDialog.student?.firstName} ${deleteDialog.student?.lastName}?`} confirmText="Delete" type="danger" />
    </div>
  );
};

export default StudentManagement;