/**
 * Simple loading spinner with size variants.
 * - sm, md, lg sizes
 * - Customizable with className prop
 * - Used throughout the app for async operations
 */
import React from 'react';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${sizes[size]} border-primary border-t-transparent rounded-full animate-spin`}
      />
    </div>
  );
};

export default LoadingSpinner;