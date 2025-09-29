import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { roleHelpers } from '../../services/authAPI';

/**
 * ProtectedRoute component that requires authentication
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @param {string[]} props.allowedRoles - Array of allowed roles (optional)
 * @param {string} props.redirectTo - Path to redirect to if not authenticated (optional)
 * @param {React.ReactNode} props.fallback - Component to show while loading (optional)
 */
function ProtectedRoute({ 
  children, 
  allowedRoles = [], 
  redirectTo = '/signin',
  fallback = null 
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state
  if (isLoading) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check role-based access if allowedRoles is specified
  if (allowedRoles.length > 0 && user?.role) {
    const hasAccess = allowedRoles.includes(user.role);
    
    if (!hasAccess) {
      // Redirect to unauthorized page or home
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
}

/**
 * AdminRoute component that requires admin role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 */
export function AdminRoute({ children }) {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * TourGuideRoute component that requires tour guide role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 */
export function TourGuideRoute({ children }) {
  return (
    <ProtectedRoute allowedRoles={['tour_guide']}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * FoodProviderRoute component that requires food provider role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 */
export function FoodProviderRoute({ children }) {
  return (
    <ProtectedRoute allowedRoles={['food_provider']}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * EventManagerRoute component that requires event manager role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 */
export function EventManagerRoute({ children }) {
  return (
    <ProtectedRoute allowedRoles={['event_manager']}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * HotelManagerRoute component that requires hotel manager role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 */
export function HotelManagerRoute({ children }) {
  return (
    <ProtectedRoute allowedRoles={['hotel_manager']}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * TouristRoute component that requires tourist role
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 */
export function TouristRoute({ children }) {
  return (
    <ProtectedRoute allowedRoles={['tourist']}>
      {children}
    </ProtectedRoute>
  );
}

/**
 * PublicRoute component that redirects authenticated users
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render
 * @param {string} props.redirectTo - Path to redirect to if authenticated (optional)
 */
export function PublicRoute({ children, redirectTo = '/' }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  // Redirect authenticated users
  if (isAuthenticated) {
    const from = location.state?.from?.pathname || redirectTo;
    return <Navigate to={from} replace />;
  }

  return children;
}

/**
 * Role-based access control hook
 * @param {string[]} allowedRoles - Array of allowed roles
 * @returns {Object} Access control information
 */
export function useRoleAccess(allowedRoles = []) {
  const { user, isAuthenticated } = useAuth();

  const hasAccess = isAuthenticated && 
    user?.role && 
    allowedRoles.length > 0 && 
    allowedRoles.includes(user.role);

  const isAdmin = user?.role === 'admin';
  const isTourGuide = user?.role === 'tour_guide';
  const isFoodProvider = user?.role === 'food_provider';
  const isEventManager = user?.role === 'event_manager';
  const isHotelManager = user?.role === 'hotel_manager';
  const isTourist = user?.role === 'tourist';

  return {
    hasAccess,
    isAdmin,
    isTourGuide,
    isFoodProvider,
    isEventManager,
    isHotelManager,
    isTourist,
    userRole: user?.role,
    roleDisplayName: roleHelpers.getRoleDisplayName(user?.role)
  };
}

export default ProtectedRoute;