/**
 * Navigation sidebar with role-based menu items.
 * - Dynamically loads menu items based on user role from constants
 * - Collapsible with smooth width animation
 * - Highlights active route with NavLink
 * - Includes logout button at the bottom
 * - Shows app logo/brand name
 */
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SIDEBAR_ITEMS } from '../../utils/constants';
import { motion } from 'framer-motion';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  // Determine role and get corresponding menu items
  const role = user?.role || 'student';
  const items = SIDEBAR_ITEMS[role] || SIDEBAR_ITEMS.student;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{
        width: isOpen ? 256 : 80,
        transition: { duration: 0.3, ease: 'easeInOut' },
      }}
      className={`fixed left-0 top-0 h-full z-50 ${
        darkMode ? 'bg-gray-900/95' : 'bg-white/95'
      } backdrop-blur-xl border-r border-border shadow-xl`}
    >
      {/* Logo / Brand */}
      <div className="flex items-center h-16 px-4 border-b border-border">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            SMS
          </div>
          <span
            className={`font-semibold text-lg whitespace-nowrap transition-opacity duration-300 ${
              isOpen ? 'opacity-100' : 'opacity-0 w-0'
            }`}
          >
            Student MS
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {items.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''} ${
                !isOpen ? 'justify-center' : ''
              }`
            }
            title={!isOpen ? item.label : ''}
          >
            <span className="text-xl flex-shrink-0">{item.icon}</span>
            <span
              className={`text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${
                isOpen ? 'opacity-100' : 'opacity-0 w-0'
              }`}
            >
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Footer with Logout */}
      <div className="border-t border-border p-3">
        <button
          onClick={handleLogout}
          className={`sidebar-link w-full ${!isOpen ? 'justify-center' : ''}`}
          title={!isOpen ? 'Logout' : ''}
        >
          <span className="text-xl flex-shrink-0">🚪</span>
          <span
            className={`text-sm font-medium whitespace-nowrap transition-opacity duration-300 ${
              isOpen ? 'opacity-100' : 'opacity-0 w-0'
            }`}
          >
            Logout
          </span>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;