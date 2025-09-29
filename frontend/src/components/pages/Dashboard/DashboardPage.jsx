import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import TouristDashboardNew from './TouristDashboardNew';
import TourGuideDashboard from './TourGuideDashboard';
import FoodProviderDashboard from './FoodProviderDashboard';
import EventManagerDashboard from './EventManagerDashboard';
import HotelManagerDashboard from './HotelManagerDashboard';

function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🏝️</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-4">Please log in to access your dashboard.</p>
        </div>
      </div>
    );
  }

  // Route to appropriate dashboard based on user role
  switch (user.role) {
    case 'tourist':
      return <TouristDashboardNew />;
    case 'tour_guide':
      return <TourGuideDashboard />;
    case 'food_provider':
      return <FoodProviderDashboard />;
    case 'event_manager':
      return <EventManagerDashboard />;
    case 'hotel_manager':
      return <HotelManagerDashboard />;
    default:
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="text-6xl mb-4">❓</div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Unknown Role</h1>
            <p className="text-gray-600 mb-4">Your account role is not recognized.</p>
          </div>
        </div>
      );
  }
}

export default DashboardPage;