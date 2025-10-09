/**
 * Protected Route Component
 * 
 * This component acts as a security guard for your app pages.
 * It checks:
 * 1. Is the user logged in?
 * 2. Does the user have the right permissions?
 * 
 * If checks fail, user is redirected to login or unauthorized page.
 * 
 * Usage Examples:
 * 
 * Basic (requires login only):
 * <ProtectedRoute>
 *   <MySecretPage />
 * </ProtectedRoute>
 * 
 * Role-specific (requires specific user type):
 * <ProtectedRoute allowedRoles={['admin']}>
 *   <AdminPanel />
 * </ProtectedRoute>
 * 
 * <ProtectedRoute allowedRoles={['tourist', 'tour_guide']}>
 *   <BookingPage />
 * </ProtectedRoute>
 */

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute Component
 * @param {Object} props - Component properties
 * @param {React.Component} props.children - The page/component to protect
 * @param {Array} props.allowedRoles - List of user roles that can access (e.g., ['admin', 'tourist'])
 */
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  // Get current user and loading state from authentication context
  const { user, loading } = useAuth();

  // STEP 1: Show loading spinner while checking authentication
  // This prevents flickering and ensures smooth user experience
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        {/* Spinning circle animation */}
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // STEP 2: Check if user is logged in
  // If not logged in, redirect to sign-in page
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  // STEP 3: Check if user has the required role/permission
  // Get user's role (handle different role field names for compatibility)
  const normalizedRole = user?.role || user?.primary_role;
  
  // If specific roles are required, check if user has one of them
  if (allowedRoles.length > 0 && !allowedRoles.includes(normalizedRole)) {
    // User is logged in but doesn't have permission
    return <Navigate to="/unauthorized" replace />;
  }

  // STEP 4: All checks passed! Show the protected page
  return children;
};

export default ProtectedRoute;