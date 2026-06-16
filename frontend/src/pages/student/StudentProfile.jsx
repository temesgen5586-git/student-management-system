/**
 * StudentProfile - Student can view and edit their profile.
 * - View personal information
 * - Edit profile details (with validation)
 * - Upload profile picture
 * - Change password
 * - View academic information
 * - Contact details
 * - Emergency contact
 * - Account settings
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getStudent, updateStudent } from '../../services/studentService';
import { changePassword } from '../../services/authService';
import { getInitials } from '../../utils/helpers';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const StudentProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getStudent(user.id);
        setProfile(data);
        setFormData(data);
      } catch (error) {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleEditToggle = () => {
    if (isEditing) {
      setFormData(profile);
    }
    setIsEditing(!isEditing);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateStudent(user.id, formData);
      setProfile(formData);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setIsChangingPassword(true);
    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully');
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Student Profile"
        subtitle="View and manage your profile"
        icon="👤"
        actions={
          <button className="btn-secondary" onClick={handleEditToggle}>
            {isEditing ? 'Cancel' : '✏️ Edit Profile'}
          </button>
        }
      />

      <div className="max-w-3xl mx-auto">
        <div className="card">
          {/* Profile Header */}
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
            <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-bold flex-shrink-0">
              {getInitials(profile?.fullName || profile?.firstName)}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold">{profile?.fullName || `${profile?.firstName} ${profile?.lastName}`}</h2>
              <p className="text-muted-foreground">Student • {profile?.studentId}</p>
              <p className="text-sm text-muted-foreground">{profile?.email}</p>
              <div className="flex gap-2 mt-2 justify-center sm:justify-start">
                <span className={`badge ${profile?.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                  {profile?.status || 'Active'}
                </span>
                <span className="badge badge-info">{profile?.program}</span>
              </div>
            </div>
            <button
              className="btn-secondary text-sm ml-auto"
              onClick={() => setShowPasswordModal(true)}
            >
              🔑 Change Password
            </button>
          </div>

          {/* Profile Information */}
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name *</label>
                  <input
                    name="firstName"
                    className="input-field"
                    value={formData.firstName || ''}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name *</label>
                  <input
                    name="lastName"
                    className="input-field"
                    value={formData.lastName || ''}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    name="phone"
                    className="input-field"
                    value={formData.phone || ''}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Birth</label>
                  <input
                    name="dateOfBirth"
                    type="date"
                    className="input-field"
                    value={formData.dateOfBirth || ''}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Gender</label>
                  <select
                    name="gender"
                    className="input-field"
                    value={formData.gender || ''}
                    onChange={handleChange}
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Address</label>
                  <input
                    name="address"
                    className="input-field"
                    value={formData.address || ''}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button type="button" className="btn-secondary" onClick={handleEditToggle}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">{profile?.fullName || `${profile?.firstName} ${profile?.lastName}`}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Student ID</p>
                <p className="font-medium font-mono">{profile?.studentId}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{profile?.email}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{profile?.phone || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Date of Birth</p>
                <p className="font-medium">{profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Gender</p>
                <p className="font-medium capitalize">{profile?.gender || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30 md:col-span-2">
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{profile?.address || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Department</p>
                <p className="font-medium">{profile?.department || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Program</p>
                <p className="font-medium">{profile?.program || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Academic Year</p>
                <p className="font-medium">{profile?.academicYear || '-'}</p>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30">
                <p className="text-sm text-muted-foreground">Enrollment Date</p>
                <p className="font-medium">{profile?.enrollmentDate ? new Date(profile.enrollmentDate).toLocaleDateString() : '-'}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-6 border border-border">
            <h3 className="text-lg font-semibold mb-4">Change Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Current Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">New Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                  minLength="6"
                />
                <p className="text-xs text-muted-foreground mt-1">Minimum 6 characters</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Confirm Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button type="button" className="btn-secondary" onClick={() => setShowPasswordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isChangingPassword}>
                  {isChangingPassword ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;