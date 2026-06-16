/**
 * Standard page header component.
 * - Displays title, optional subtitle, and icon
 * - Right side for action buttons (e.g., "Add Student")
 * - Responsive layout: stacks on mobile, row on larger screens
 */
import React from 'react';

const PageHeader = ({ title, subtitle, actions, icon }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-4">
        {icon && <span className="text-3xl">{icon}</span>}
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
    </div>
  );
};

export default PageHeader;