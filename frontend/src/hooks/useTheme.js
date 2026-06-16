/**
 * useTheme - Theme hook for accessing dark mode state and toggle.
 * Provides access to theme context for switching between light/dark modes.
 * - Returns darkMode boolean and toggleDarkMode function
 * - Throws error if used outside ThemeProvider
 * - Persists theme preference in localStorage
 */
import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default useTheme;