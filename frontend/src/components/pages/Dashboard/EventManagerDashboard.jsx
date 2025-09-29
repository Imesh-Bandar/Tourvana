import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';

function EventManagerDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center">
              {user?.profile_picture ? (
                <img 
                  src={user.profile_picture} 
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || '🎉'}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome, {user?.name}! 🎉
              </h1>
              <p className="text-gray-600">Create unforgettable events and experiences</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">🎪</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">18</p>
                <p className="text-gray-600 text-sm">Active Events</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">👥</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">1,245</p>
                <p className="text-gray-600 text-sm">Total Attendees</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">⭐</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">4.7</p>
                <p className="text-gray-600 text-sm">Average Rating</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">💰</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">$12,890</p>
                <p className="text-gray-600 text-sm">Monthly Revenue</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link 
            to="/events/create" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">➕</div>
            <h3 className="font-semibold text-gray-900 mb-1">Create Event</h3>
            <p className="text-gray-600 text-sm">Plan a new event</p>
          </Link>
          
          <Link 
            to="/events/manage" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🎪</div>
            <h3 className="font-semibold text-gray-900 mb-1">Manage Events</h3>
            <p className="text-gray-600 text-sm">Edit existing events</p>
          </Link>
          
          <Link 
            to="/events/bookings" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-gray-900 mb-1">Bookings</h3>
            <p className="text-gray-600 text-sm">View reservations</p>
          </Link>
          
          <Link 
            to="/events/analytics" 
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
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Events</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🎵</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Jazz Night Concert</p>
                  <p className="text-sm text-gray-600">Dec 30, 2024 • 8:00 PM</p>
                  <p className="text-xs text-gray-500">120/150 tickets sold</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🍷</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Wine & Dine Experience</p>
                  <p className="text-sm text-gray-600">Jan 5, 2025 • 7:00 PM</p>
                  <p className="text-xs text-gray-500">45/80 tickets sold</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Selling</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🎨</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Art Gallery Opening</p>
                  <p className="text-sm text-gray-600">Jan 12, 2025 • 6:00 PM</p>
                  <p className="text-xs text-gray-500">0/100 tickets sold</p>
                </div>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Draft</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Bookings</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="text-2xl">🎫</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Jazz Night Concert</p>
                  <p className="text-sm text-gray-600">2 tickets • Sarah Johnson</p>
                  <p className="text-xs text-gray-500">Booked 5 minutes ago</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">$80.00</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="text-2xl">🎫</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Wine & Dine Experience</p>
                  <p className="text-sm text-gray-600">4 tickets • Mike Chen</p>
                  <p className="text-xs text-gray-500">Booked 1 hour ago</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">$200.00</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventManagerDashboard;