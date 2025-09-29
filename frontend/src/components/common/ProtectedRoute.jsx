import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * ProtectedRoute component that requires authentication
 * Redirects to login if user is not authenticated
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Redirect to login if not authenticated, preserving the intended destination
  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Render the protected component
  return children;
}

/**
 * RoleProtectedRoute component that requires specific roles
 * Redirects to unauthorized page if user doesn't have required role
 */
export function RoleProtectedRoute({ children, allowedRoles = [], redirectTo = '/unauthorized' }) {
  const { isAuthenticated, isLoading, user, hasAnyRole } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Check if user has any of the allowed roles
  if (allowedRoles.length > 0 && !hasAnyRole(allowedRoles)) {
    return <Navigate to={redirectTo} replace />;
  }

  // Render the protected component
  return children;
}

/**
 * AdminRoute component that requires admin role
 */
export function AdminRoute({ children }) {
  return (
    <RoleProtectedRoute allowedRoles={['admin']}>
      {children}
    </RoleProtectedRoute>
  );
}

/**
 * TourGuideRoute component that requires tour guide role
 */
export function TourGuideRoute({ children }) {
  return (
    <RoleProtectedRoute allowedRoles={['tour_guide']}>
      {children}
    </RoleProtectedRoute>
  );
}

/**
 * FoodProviderRoute component that requires food provider role
 */
export function FoodProviderRoute({ children }) {
  return (
    <RoleProtectedRoute allowedRoles={['food_provider']}>
      {children}
    </RoleProtectedRoute>
  );
}

/**
 * EventManagerRoute component that requires event manager role
 */
export function EventManagerRoute({ children }) {
  return (
    <RoleProtectedRoute allowedRoles={['event_manager']}>
      {children}
    </RoleProtectedRoute>
  );
}

/**
 * HotelManagerRoute component that requires hotel manager role
 */
export function HotelManagerRoute({ children }) {
  return (
    <RoleProtectedRoute allowedRoles={['hotel_manager']}>
      {children}
    </RoleProtectedRoute>
  );
}

/**
 * BusinessRoute component that allows business-related roles
 */
export function BusinessRoute({ children }) {
  return (
    <RoleProtectedRoute allowedRoles={['tour_guide', 'food_provider', 'event_manager', 'hotel_manager']}>
      {children}
    </RoleProtectedRoute>
  );
}

export default ProtectedRoute;