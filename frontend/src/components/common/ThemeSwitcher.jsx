/**
 * Theme toggle button.
 * - Switches between light and dark mode
 * - Persists preference in localStorage
 * - Animated icon transition (sun/moon)
 */
import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const ThemeSwitcher = () => {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <button
      onClick={toggleDarkMode}
      className="p-2 rounded-xl hover:bg-secondary transition-colors relative"
      aria-label="Toggle theme"
    >
      <div className="relative w-6 h-6">
        {/* Sun icon - visible in light mode */}
        <span
          className={`absolute inset-0 transition-all duration-300 ${
            darkMode ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
          }`}
        >
          ☀️
        </span>
        {/* Moon icon - visible in dark mode */}
        <span
          className={`absolute inset-0 transition-all duration-300 ${
            darkMode ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
          }`}
        >
          🌙
        </span>
      </div>
    </button>
  );
};

export default ThemeSwitcher;