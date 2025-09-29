import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';

function TouristDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              {user?.profile_picture ? (
                <img 
                  src={user.profile_picture} 
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || '🏖️'}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user?.name}! 🏖️
              </h1>
              <p className="text-gray-600">Ready for your next adventure?</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link 
            to="/search" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🔍</div>
            <h3 className="font-semibold text-gray-900 mb-1">Search Tours</h3>
            <p className="text-gray-600 text-sm">Find amazing destinations</p>
          </Link>
          
          <Link 
            to="/bookings" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-gray-900 mb-1">My Bookings</h3>
            <p className="text-gray-600 text-sm">View your reservations</p>
          </Link>
          
          <Link 
            to="/hotels" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🏨</div>
            <h3 className="font-semibold text-gray-900 mb-1">Hotels</h3>
            <p className="text-gray-600 text-sm">Book accommodations</p>
          </Link>
          
          <Link 
            to="/restaurants" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🍽️</div>
            <h3 className="font-semibold text-gray-900 mb-1">Dining</h3>
            <p className="text-gray-600 text-sm">Discover local cuisine</p>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Bookings</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🏖️</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Beach Paradise Tour</p>
                  <p className="text-sm text-gray-600">Booked for Dec 25, 2024</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Confirmed</span>
              </div>
              <div className="text-center py-4">
                <p className="text-gray-500">No recent bookings</p>
                <Link to="/search" className="text-blue-600 hover:text-blue-800 text-sm">
                  Start exploring →
                </Link>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended for You</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl">🗺️</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">City Walking Tour</p>
                  <p className="text-sm text-gray-600">Explore local history</p>
                </div>
                <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded-full hover:bg-blue-700">
                  View
                </button>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl">🍷</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Wine Tasting Experience</p>
                  <p className="text-sm text-gray-600">Local vineyards tour</p>
                </div>
                <button className="px-3 py-1 bg-purple-600 text-white text-xs rounded-full hover:bg-purple-700">
                  View
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TouristDashboard;