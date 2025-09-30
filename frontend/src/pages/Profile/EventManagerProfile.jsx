import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const EventManagerProfile = () => {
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
          <div className="flex items-center space-x-6 mb-4">
            <div className="w-32 h-32 rounded-full bg-pink-100 flex items-center justify-center">
              <span className="text-5xl">🎉</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">City Events Co.</h1>
              <p className="text-gray-600">License No. 1234567890</p>
              <p className="text-gray-600 mt-1">Event Categories: Concerts, Festivals, Workshops</p>
            </div>
          </div>
          <button className="w-full md:w-auto px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
            Edit Profile
          </button>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          <p className="text-gray-700">
            City Events Co. is a premier event management company specializing in creating unforgettable experiences. From large-scale concerts and vibrant festivals to intimate workshops and corporate events, we handle every detail with precision and creativity. Our team of experienced professionals is dedicated to delivering exceptional events that exceed expectations and leave a lasting impression.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EventManagerProfile;