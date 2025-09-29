import React from 'react';
import { FaSpinner } from 'react-icons/fa';

function LoadingSpinner({ size = 'large', message = 'Loading...' }) {
  const sizeClasses = {
    small: 'h-4 w-4',
    medium: 'h-6 w-6',
    large: 'h-8 w-8',
    xlarge: 'h-12 w-12'
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="text-center">
        <FaSpinner className={`animate-spin text-blue-600 mx-auto mb-4 ${sizeClasses[size]}`} />
        <p className="text-gray-600 text-sm">{message}</p>
      </div>
    </div>
  );
}

export default LoadingSpinner;