import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';

function HotelManagerDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-indigo-500 to-blue-600 flex items-center justify-center">
              {user?.profile_picture ? (
                <img 
                  src={user.profile_picture} 
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || '🏨'}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome, {user?.name}! 🏨
              </h1>
              <p className="text-gray-600">Provide exceptional hospitality experiences</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">🛏️</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">45/60</p>
                <p className="text-gray-600 text-sm">Rooms Occupied</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">📊</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">75%</p>
                <p className="text-gray-600 text-sm">Occupancy Rate</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">⭐</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">4.6</p>
                <p className="text-gray-600 text-sm">Average Rating</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">💰</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">$18,450</p>
                <p className="text-gray-600 text-sm">Monthly Revenue</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link 
            to="/hotel/rooms" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🛏️</div>
            <h3 className="font-semibold text-gray-900 mb-1">Room Management</h3>
            <p className="text-gray-600 text-sm">Manage room availability</p>
          </Link>
          
          <Link 
            to="/hotel/bookings" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-gray-900 mb-1">Reservations</h3>
            <p className="text-gray-600 text-sm">View guest bookings</p>
          </Link>
          
          <Link 
            to="/hotel/guests" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">👥</div>
            <h3 className="font-semibold text-gray-900 mb-1">Guest Management</h3>
            <p className="text-gray-600 text-sm">Manage guest services</p>
          </Link>
          
          <Link 
            to="/hotel/analytics" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📈</div>
            <h3 className="font-semibold text-gray-900 mb-1">Analytics</h3>
            <p className="text-gray-600 text-sm">Track performance</p>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Check-ins</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🛏️</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Room 205 - Deluxe Suite</p>
                  <p className="text-sm text-gray-600">Sarah Johnson • 3 nights</p>
                  <p className="text-xs text-gray-500">Checked in 2 hours ago</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🛏️</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Room 312 - Standard Room</p>
                  <p className="text-sm text-gray-600">Mike Chen • 2 nights</p>
                  <p className="text-xs text-gray-500">Checked in 4 hours ago</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Check-outs</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl">🚪</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Room 108 - Family Suite</p>
                  <p className="text-sm text-gray-600">Johnson Family • Tomorrow 11:00 AM</p>
                </div>
                <button className="px-3 py-1 bg-yellow-600 text-white text-xs rounded-full hover:bg-yellow-700">
                  Prepare
                </button>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl">🚪</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Room 245 - Ocean View</p>
                  <p className="text-sm text-gray-600">Emma Wilson • Tomorrow 12:00 PM</p>
                </div>
                <button className="px-3 py-1 bg-yellow-600 text-white text-xs rounded-full hover:bg-yellow-700">
                  Prepare
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Room Status Overview */}
        <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Room Status Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl mb-2">🟢</div>
              <p className="text-2xl font-bold text-green-600">45</p>
              <p className="text-sm text-gray-600">Occupied</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl mb-2">🔵</div>
              <p className="text-2xl font-bold text-blue-600">15</p>
              <p className="text-sm text-gray-600">Available</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl mb-2">🟡</div>
              <p className="text-2xl font-bold text-yellow-600">3</p>
              <p className="text-sm text-gray-600">Maintenance</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl mb-2">🟣</div>
              <p className="text-2xl font-bold text-purple-600">12</p>
              <p className="text-sm text-gray-600">Reserved</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HotelManagerDashboard;