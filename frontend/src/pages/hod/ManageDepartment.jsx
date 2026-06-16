/**
 * ManageDepartment - HOD can view and manage department details.
 * - View department information (name, code, faculty, HOD)
 * - Edit department details
 * - View department statistics
 * - Manage department settings
 * - View department budget allocation
 * - Update department description
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getDepartment, updateDepartment } from '../../services/departmentService';
import { getDepartmentStatistics } from '../../services/dashboardService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ManageDepartment = () => {
  const { user } = useAuth();
  const [department, setDepartment] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [deptData, statsData] = await Promise.all([
          getDepartment(user.departmentId),
          getDepartmentStatistics(user.departmentId),
        ]);
        setDepartment(deptData);
        setStats(statsData);
        setFormData(deptData);
      } catch (error) {
        toast.error('Failed to load department data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setFormData(department);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateDepartment(user.departmentId, formData);
      setDepartment(formData);
      setIsEditing(false);
      toast.success('Department updated successfully');
    } catch (error) {
      toast.error('Failed to update department');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Manage Department"
        subtitle="View and manage your department details"
        icon="📚"
        actions={
          <button className="btn-secondary" onClick={handleEditToggle}>
            {isEditing ? 'Cancel' : '✏️ Edit Department'}
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Details */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Department Information</h3>
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Department Name</label>
                  <input
                    name="name"
                    className="input-field"
                    value={formData.name || ''}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Code</label>
                  <input
                    name="code"
                    className="input-field"
                    value={formData.code || ''}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    name="description"
                    className="input-field"
                    rows="3"
                    value={formData.description || ''}
                    onChange={handleChange}
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button type="button" className="btn-secondary" onClick={handleEditToggle}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                  <span className="text-muted-foreground">Department Name</span>
                  <span className="font-medium">{department?.name}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                  <span className="text-muted-foreground">Code</span>
                  <span className="font-mono font-medium">{department?.code}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                  <span className="text-muted-foreground">Faculty</span>
                  <span className="font-medium">{department?.faculty?.name || department?.faculty}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                  <span className="text-muted-foreground">Head of Department</span>
                  <span className="font-medium">{department?.hod?.fullName || department?.hod || user?.fullName}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                  <span className="text-muted-foreground">Status</span>
                  <span className={`badge ${department?.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                    {department?.status || 'Active'}
                  </span>
                </div>
                {department?.description && (
                  <div className="p-3 rounded-xl bg-secondary/30">
                    <span className="text-muted-foreground block mb-1">Description</span>
                    <p className="text-sm">{department.description}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Department Statistics */}
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Department Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl bg-primary/10">
                <span className="text-sm">👨‍🏫 Teachers</span>
                <span className="font-bold text-lg">{stats?.teachers || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-green-500/10">
                <span className="text-sm">🎓 Students</span>
                <span className="font-bold text-lg">{stats?.students || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-purple-500/10">
                <span className="text-sm">📖 Courses</span>
                <span className="font-bold text-lg">{stats?.courses || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-amber-500/10">
                <span className="text-sm">📈 Avg Grade</span>
                <span className="font-bold text-lg">{stats?.avgGrade || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-blue-500/10">
                <span className="text-sm">✅ Attendance Rate</span>
                <span className="font-bold text-lg">{stats?.attendanceRate || 0}%</span>
              </div>
            </div>
          </div>

          <div className="card mt-4">
            <h4 className="font-semibold mb-2">Budget Allocation</h4>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Annual Budget</span>
              <span className="font-bold">${stats?.budget?.toLocaleString() || '0'}</span>
            </div>
            <div className="mt-2">
              <div className="flex justify-between text-sm">
                <span>Used: {stats?.budgetUsed || 0}%</span>
                <span>Remaining: {stats?.budgetRemaining || 0}%</span>
              </div>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(stats?.budgetUsed || 0, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageDepartment;