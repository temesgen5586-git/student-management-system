/**
 * useAuth - Authentication hook for accessing auth state and methods.
 * Provides a convenient way to access authentication context in any component.
 * - Returns user object, login/logout functions, and role checks
 * - Throws error if used outside AuthProvider
 * - Includes loading state for authentication checks
 */
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default useAuth;