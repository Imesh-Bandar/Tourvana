import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import TouristProfile from './TouristProfile';
import TourGuideProfile from './TourGuideProfile';
import HotelManagerProfile from './HotelManagerProfile';
import EventManagerProfile from './EventManagerProfile';
import FoodProviderProfile from './FoodProviderProfile';

const ProfilePage = () => {
  const { user, loading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600 mb-4">Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const renderProfileByRole = () => {
    switch (user.role) {
      case 'tourist':
        return <TouristProfile user={user} isEditing={isEditing} setIsEditing={setIsEditing} />;
      case 'tour_guide':
        return <TourGuideProfile user={user} isEditing={isEditing} setIsEditing={setIsEditing} />;
      case 'hotel_manager':
        return <HotelManagerProfile user={user} isEditing={isEditing} setIsEditing={setIsEditing} />;
      case 'event_manager':
        return <EventManagerProfile user={user} isEditing={isEditing} setIsEditing={setIsEditing} />;
      case 'food_provider':
        return <FoodProviderProfile user={user} isEditing={isEditing} setIsEditing={setIsEditing} />;
      default:
        return <TouristProfile user={user} isEditing={isEditing} setIsEditing={setIsEditing} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderProfileByRole()}
    </div>
  );
};

export default ProfilePage;