import React, { useState, useEffect } from 'react';
import DashboardHeader from '../../components/layout/DashboardHeader';
import TouristProfile from '../../components/profiles/TouristProfile';
import TourGuideProfile from '../../components/profiles/TourGuideProfile';
import FoodProviderProfile from '../../components/profiles/FoodProviderProfile';
import HotelManagerProfile from '../../components/profiles/HotelManagerProfile';
import EventManagerProfile from '../../components/profiles/EventManagerProfile';

const ProfilePage = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const renderProfileComponent = () => {
    if (!user) return null;

    switch (user.primary_role) {
      case 'tourist':
        return <TouristProfile />;
      case 'tour_guide':
        return <TourGuideProfile />;
      case 'food_provider':
        return <FoodProviderProfile />;
      case 'hotel_manager':
        return <HotelManagerProfile />;
      case 'event_manager':
        return <EventManagerProfile />;
      default:
        return <TouristProfile />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      {renderProfileComponent()}
    </div>
  );
};

export default ProfilePage;