import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { getPermissionsForRole, PERMISSIONS, ROLE_LABELS } from '../../utils/rolePermissions';
import { updateRolePermissions } from '../../services/userService';
import toast from 'react-hot-toast';

const RolePermissionMatrix = () => {
  const [roles, setRoles] = useState(['admin', 'dean', 'hod', 'teacher', 'student', 'finance', 'hr']);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initialize with default permissions
    const initial = {};
    roles.forEach(role => {
      initial[role] = getPermissionsForRole(role);
    });
    setPermissions(initial);
  }, [roles]);

  const togglePermission = (role, permission) => {
    setPermissions(prev => {
      const current = prev[role] || [];
      const updated = current.includes(permission)
        ? current.filter(p => p !== permission)
        : [...current, permission];
      return { ...prev, [role]: updated };
    });
  };

  const savePermissions = async () => {
    setLoading(true);
    try {
      // Assume API to update permissions
      await updateRolePermissions(permissions);
      toast.success('Permissions updated');
    } catch (error) {
      toast.error('Failed to update');
    } finally {
      setLoading(false);
    }
  };

  const permissionList = Object.values(PERMISSIONS);

  return (
    <div>
      <PageHeader title="Role Permission Matrix" subtitle="Define what each role can do" icon="🔒" actions={<button className="btn-primary" onClick={savePermissions} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button>} />
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="px-4 py-3 text-left font-semibold">Permission</th>
              {roles.map(role => (
                <th key={role} className="px-4 py-3 text-center font-semibold capitalize">{ROLE_LABELS[role] || role}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissionList.map(perm => (
              <tr key={perm} className="border-b border-border/50 hover:bg-secondary/30">
                <td className="px-4 py-3">{perm.replace(/_/g, ' ')}</td>
                {roles.map(role => (
                  <td key={`${role}-${perm}`} className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={permissions[role]?.includes(perm) || false}
                      onChange={() => togglePermission(role, perm)}
                      className="w-4 h-4 rounded border-border accent-primary"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RolePermissionMatrix;