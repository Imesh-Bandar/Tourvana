import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const HotelManagerProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      if (response.success) {
        setProfile(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const facilities = [
    { icon: '🏊', label: 'Swimming Pool' },
    { icon: '💪', label: 'Fitness Center' },
    { icon: '📶', label: 'Free Wi-Fi' },
    { icon: '🚗', label: 'Parking' },
    { icon: '🍽️', label: 'Restaurant' },
    { icon: '💆', label: 'Spa' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          <div className="relative h-48 bg-gradient-to-r from-blue-400 to-cyan-500">
            <div className="absolute -bottom-16 left-8">
              <div className="w-32 h-32 rounded bg-white border-4 border-white shadow-lg flex items-center justify-center">
                <span className="text-6xl">🏨</span>
              </div>
            </div>
          </div>
          <div className="pt-20 px-8 pb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">The Grand Oasis Hotel</h1>
                <p className="text-gray-600 mt-1">License Number: 123456789</p>
              </div>
              <button className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          <p className="text-gray-700">
            The Grand Oasis Hotel offers luxurious accommodations and exceptional service in the heart of the city. Our hotel features a variety of amenities, including a fitness center, spa, and multiple dining options. We are committed to providing a memorable experience for all our guests.
          </p>
        </div>

        {/* Facilities Section */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Facilities</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {facilities.map((facility) => (
              <div
                key={facility.label}
                className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center space-y-2 hover:border-cyan-500 transition-colors"
              >
                <span className="text-3xl">{facility.icon}</span>
                <span className="text-sm text-gray-700 text-center">{facility.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelManagerProfile;