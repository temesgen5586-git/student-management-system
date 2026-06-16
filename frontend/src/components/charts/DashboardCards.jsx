/**
 * DashboardCards - Displays key metrics in a grid of stat cards.
 * - Each card shows an icon, label, and value
 * - Uses gradient backgrounds with configurable colors
 * - Animates in with staggered delay using Framer Motion
 * - Accepts custom stats array or uses default demo data
 */
import React from 'react';
import { motion } from 'framer-motion';

const DashboardCards = ({ stats }) => {
  // Default stats for demo/fallback
  const defaultStats = [
    { label: 'Total Students', value: '1,234', icon: '🎓', color: 'from-blue-500 to-blue-600' },
    { label: 'Total Teachers', value: '86', icon: '👨‍🏫', color: 'from-green-500 to-green-600' },
    { label: 'Total Courses', value: '45', icon: '📚', color: 'from-purple-500 to-purple-600' },
    { label: 'Revenue', value: '$45,678', icon: '💰', color: 'from-amber-500 to-amber-600' },
  ];

  const data = stats || defaultStats;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {data.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`stat-card bg-gradient-to-br ${stat.color}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white/80">{stat.label}</p>
              <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
            </div>
            <div className="text-3xl text-white/70">{stat.icon}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default DashboardCards;