import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

const DashboardRouter = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  // Redirect to appropriate dashboard based on user role
  switch (user.primary_role) {
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'tourist':
      return <Navigate to="/tourist/dashboard" replace />;
    case 'tour_guide':
      return <Navigate to="/guide/dashboard" replace />;
    case 'food_provider':
      return <Navigate to="/food/dashboard" replace />;
    case 'event_manager':
      return <Navigate to="/events/dashboard" replace />;
    case 'hotel_manager':
      return <Navigate to="/hotel/dashboard" replace />;
    default:
      return <Navigate to="/tourist/dashboard" replace />;
  }
};

export default DashboardRouter;