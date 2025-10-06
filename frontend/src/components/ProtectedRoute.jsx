import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute component to guard routes that require authentication
 * @param {Object} props - Component props
 * @param {React.Component} props.children - Child components to render if authenticated
 * @param {Array} props.allowedRoles - Array of roles allowed to access this route
 */
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const normalizedRole = user?.role || user?.primary_role;
  if (allowedRoles.length > 0) {
    if (!normalizedRole) return <Navigate to="/unauthorized" replace />;
    // Special case: event ticket booking is tourist-only
    const pathname = window.location?.pathname || '';
    const isEventBookingFlow = pathname.startsWith('/booking/event-booking') || pathname.startsWith('/events/');
    if (isEventBookingFlow && normalizedRole !== 'tourist') {
      return <Navigate to="/unauthorized" replace />;
    }
    if (!allowedRoles.includes(normalizedRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;