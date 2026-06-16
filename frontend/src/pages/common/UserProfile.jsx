import React from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getInitials } from '../../utils/helpers';

const UserProfile = () => {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader title="My Profile" subtitle="View your profile" icon="👤" />
      <div className="max-w-3xl mx-auto">
        <div className="card">
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
            <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-bold flex-shrink-0">
              {getInitials(user?.fullName || user?.email)}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold">{user?.fullName || 'User'}</h2>
              <p className="text-muted-foreground capitalize">{user?.role || 'User'}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-secondary/30"><p className="text-sm text-muted-foreground">Full Name</p><p className="font-medium">{user?.fullName || '-'}</p></div>
            <div className="p-4 rounded-xl bg-secondary/30"><p className="text-sm text-muted-foreground">Email</p><p className="font-medium">{user?.email || '-'}</p></div>
            <div className="p-4 rounded-xl bg-secondary/30"><p className="text-sm text-muted-foreground">Role</p><p className="font-medium capitalize">{user?.role || '-'}</p></div>
            <div className="p-4 rounded-xl bg-secondary/30"><p className="text-sm text-muted-foreground">Member Since</p><p className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;