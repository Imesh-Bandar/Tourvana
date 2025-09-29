import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Spinner from '@/components/ui/Spinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[];
  requireAuth?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requireAuth = true,
}) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (requireAuth && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    
    // Check primary role
    if (!roles.includes(user.primary_role)) {
      // Also check if user has the role in their roles object
      const hasRole = roles.some(role => {
        switch (role) {
          case 'tour_guide':
            return user.roles.tour_guide?.approval_status === 'approved';
          case 'hotel_manager':
            return user.roles.hotel_manager?.approval_status === 'approved';
          case 'event_manager':
            return user.roles.event_manager?.approval_status === 'approved';
          case 'food_provider':
            return user.roles.food_provider?.approval_status === 'approved';
          default:
            return false;
        }
      });

      if (!hasRole) {
        return <Navigate to="/unauthorized" replace />;
      }
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;