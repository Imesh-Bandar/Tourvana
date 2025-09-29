import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';

function TourGuideDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-green-500 to-blue-600 flex items-center justify-center">
              {user?.profile_picture ? (
                <img 
                  src={user.profile_picture} 
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || '🗺️'}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome, {user?.name}! 🗺️
              </h1>
              <p className="text-gray-600">Guide travelers to amazing experiences</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">👥</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">24</p>
                <p className="text-gray-600 text-sm">Total Clients</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">⭐</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">4.8</p>
                <p className="text-gray-600 text-sm">Average Rating</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">📅</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">12</p>
                <p className="text-gray-600 text-sm">Tours This Month</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">💰</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">$2,450</p>
                <p className="text-gray-600 text-sm">Monthly Earnings</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link 
            to="/guide/tours" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🎯</div>
            <h3 className="font-semibold text-gray-900 mb-1">My Tours</h3>
            <p className="text-gray-600 text-sm">Manage your tour offerings</p>
          </Link>
          
          <Link 
            to="/guide/bookings" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-gray-900 mb-1">Bookings</h3>
            <p className="text-gray-600 text-sm">View client reservations</p>
          </Link>
          
          <Link 
            to="/guide/schedule" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📅</div>
            <h3 className="font-semibold text-gray-900 mb-1">Schedule</h3>
            <p className="text-gray-600 text-sm">Manage your calendar</p>
          </Link>
          
          <Link 
            to="/guide/earnings" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">💰</div>
            <h3 className="font-semibold text-gray-900 mb-1">Earnings</h3>
            <p className="text-gray-600 text-sm">Track your income</p>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Tours</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🏖️</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Beach Paradise Tour</p>
                  <p className="text-sm text-gray-600">Tomorrow at 9:00 AM • 4 guests</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Confirmed</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🏛️</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Historical City Walk</p>
                  <p className="text-sm text-gray-600">Dec 28 at 2:00 PM • 6 guests</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Pending</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reviews</h3>
            <div className="space-y-3">
              <div className="p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <div className="flex text-yellow-500 mr-2">
                    ⭐⭐⭐⭐⭐
                  </div>
                  <span className="text-sm font-medium">Sarah Johnson</span>
                </div>
                <p className="text-sm text-gray-600">"Amazing tour! {user?.name} was knowledgeable and friendly."</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <div className="flex text-yellow-500 mr-2">
                    ⭐⭐⭐⭐⭐
                  </div>
                  <span className="text-sm font-medium">Mike Chen</span>
                </div>
                <p className="text-sm text-gray-600">"Best guide in the city! Highly recommend."</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TourGuideDashboard;