import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const TourGuideProfile = () => {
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
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-32 h-32 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-5xl">👨‍💼</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Birthuran K</h1>
                <p className="text-gray-600">Experienced Tour Guide</p>
              </div>
            </div>
            <button className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              Edit Profile
            </button>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Bio</h3>
              <p className="text-gray-900">
                I'm a passionate tour guide with over 5 years of experience, specializing in historical and cultural tours. I love sharing the rich history and vibrant culture of our city with visitors from around the world.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Languages</h3>
              <p className="text-gray-900">English, Spanish, French</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Specializations</h3>
              <p className="text-gray-900">Historical Tours, Cultural Tours, Walking Tours</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">License Number</h3>
              <p className="text-gray-900">TG123456789</p>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pricing</h2>
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Hourly Rate</h3>
            <p className="text-2xl font-bold text-gray-900">$50/hour</p>
          </div>
        </div>

        {/* Verification Documents */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Verification Documents</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-lg p-4 bg-teal-50">
              <div className="h-40 bg-white rounded mb-2 flex items-center justify-center">
                <span className="text-gray-400">License Document</span>
              </div>
              <p className="text-sm text-center text-gray-600">Tour Guide License</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="h-40 bg-white rounded mb-2 flex items-center justify-center">
                <span className="text-gray-400">Certification</span>
              </div>
              <p className="text-sm text-center text-gray-600">Tourism Certification</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourGuideProfile;