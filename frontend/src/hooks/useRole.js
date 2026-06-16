/**
 * useRole - Role-based access control hook.
 * Provides convenient methods for checking user roles and permissions.
 * - Checks if user has specific role(s)
 * - Checks if user has specific permission
 * - Returns role-based information
 * - Useful for conditional rendering based on user role
 */
import { useAuth } from './useAuth';
import { hasPermission, getPermissionsForRole, ROLE_LABELS } from '../utils/rolePermissions';

export const useRole = () => {
  const { user, isAuthenticated } = useAuth();

  /**
   * Check if user has any of the specified roles
   * @param {string|string[]} roles - Single role or array of roles
   * @returns {boolean}
   */
  const hasRole = (roles) => {
    if (!isAuthenticated || !user) return false;
    if (!roles) return true;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role);
  };

  /**
   * Check if user has a specific permission
   * @param {string} permission - Permission key from PERMISSIONS
   * @returns {boolean}
   */
  const hasPermissionFor = (permission) => {
    if (!isAuthenticated || !user) return false;
    return hasPermission(user.role, permission);
  };

  /**
   * Get all permissions for the current user's role
   * @returns {string[]}
   */
  const getMyPermissions = () => {
    if (!isAuthenticated || !user) return [];
    return getPermissionsForRole(user.role);
  };

  /**
   * Get the display label for the user's role
   * @returns {string}
   */
  const getRoleLabel = () => {
    if (!isAuthenticated || !user) return 'Guest';
    return ROLE_LABELS[user.role] || user.role;
  };

  /**
   * Check if user is a specific role (convenience method)
   */
  const isAdmin = () => hasRole('admin');
  const isDean = () => hasRole('dean');
  const isHOD = () => hasRole('hod');
  const isTeacher = () => hasRole('teacher');
  const isStudent = () => hasRole('student');
  const isFinance = () => hasRole('finance');
  const isHR = () => hasRole('hr');

  return {
    user,
    isAuthenticated,
    hasRole,
    hasPermissionFor,
    getMyPermissions,
    getRoleLabel,
    isAdmin,
    isDean,
    isHOD,
    isTeacher,
    isStudent,
    isFinance,
    isHR,
  };
};

export default useRole;