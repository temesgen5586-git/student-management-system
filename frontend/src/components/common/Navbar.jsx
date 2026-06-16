/**
 * Top navigation bar.
 * - Displays greeting and user name
 * - Contains theme switcher and notification bell
 * - Profile dropdown with user info and quick links
 * - Toggle button for sidebar (hamburger menu)
 */
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../context/NotificationContext';
import { getInitials, getGreeting } from '../../utils/helpers';
import ThemeSwitcher from './ThemeSwitcher';
import NotificationBell from './NotificationBell';
import { Link } from 'react-router-dom';

const Navbar = ({ onToggleSidebar }) => {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const { unreadCount } = useNotification();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const greeting = getGreeting();

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border px-6 h-16 flex items-center justify-between">
      {/* Left: Hamburger + Greeting */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl hover:bg-secondary transition-colors"
          aria-label="Toggle sidebar"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div>
          <h1 className="text-lg font-semibold">
            {greeting}, {user?.fullName?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-xs text-muted-foreground hidden sm:block">
            Welcome back to your dashboard
          </p>
        </div>
      </div>

      {/* Right: Theme, Notifications, Profile */}
      <div className="flex items-center gap-3">
        <ThemeSwitcher />
        <NotificationBell />

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary transition-colors"
            aria-label="Profile menu"
          >
            <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-sm">
              {getInitials(user?.fullName || user?.email)}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium leading-tight">
                {user?.fullName || user?.email}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {user?.role || 'User'}
              </p>
            </div>
          </button>

          {/* Dropdown menu */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-xl py-2 z-50">
              <div className="px-4 py-3 border-b border-border">
                <p className="font-medium">{user?.fullName || user?.email}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
              <Link
                to="/profile"
                className="flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors"
                onClick={() => setShowProfileMenu(false)}
              >
                <span>👤</span> Profile
              </Link>
              <Link
                to="/settings"
                className="flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors"
                onClick={() => setShowProfileMenu(false)}
              >
                <span>⚙️</span> Settings
              </Link>
              <Link
                to="/help"
                className="flex items-center gap-3 px-4 py-2 hover:bg-secondary transition-colors"
                onClick={() => setShowProfileMenu(false)}
              >
                <span>❓</span> Help & Support
              </Link>
              <div className="border-t border-border my-1"></div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  // Logout is handled in Sidebar, but we can trigger it here too
                }}
                className="flex items-center gap-3 px-4 py-2 w-full text-left hover:bg-secondary transition-colors text-destructive"
              >
                <span>🚪</span> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;