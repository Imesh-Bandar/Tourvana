import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';

function FoodProviderDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-orange-500 to-red-600 flex items-center justify-center">
              {user?.profile_picture ? (
                <img 
                  src={user.profile_picture} 
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || '🍽️'}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome, {user?.name}! 🍽️
              </h1>
              <p className="text-gray-600">Serve delicious experiences to travelers</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">🛒</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">156</p>
                <p className="text-gray-600 text-sm">Total Orders</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">⭐</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">4.5</p>
                <p className="text-gray-600 text-sm">Average Rating</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">📊</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">89%</p>
                <p className="text-gray-600 text-sm">Customer Satisfaction</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <div className="text-2xl mr-3">💰</div>
              <div>
                <p className="text-2xl font-bold text-gray-900">$3,240</p>
                <p className="text-gray-600 text-sm">Monthly Revenue</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link 
            to="/food/menu" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">📋</div>
            <h3 className="font-semibold text-gray-900 mb-1">Menu Management</h3>
            <p className="text-gray-600 text-sm">Update your menu items</p>
          </Link>
          
          <Link 
            to="/food/orders" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">🛒</div>
            <h3 className="font-semibold text-gray-900 mb-1">Orders</h3>
            <p className="text-gray-600 text-sm">Manage customer orders</p>
          </Link>
          
          <Link 
            to="/food/reviews" 
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-2">⭐</div>
            <h3 className="font-semibold text-gray-900 mb-1">Reviews</h3>
            <p className="text-gray-600 text-sm">View customer feedback</p>
          </Link>
          
          <Link 
            to="/food/analytics" 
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
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🍝</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Pasta Carbonara</p>
                  <p className="text-sm text-gray-600">Order #1234 • $24.99</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Delivered</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🍕</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Margherita Pizza</p>
                  <p className="text-sm text-gray-600">Order #1235 • $18.50</p>
                </div>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">Preparing</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl">🥗</div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Caesar Salad</p>
                  <p className="text-sm text-gray-600">Order #1236 • $12.99</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">New</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Items</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🍝</div>
                  <div>
                    <p className="font-medium text-gray-900">Pasta Carbonara</p>
                    <p className="text-sm text-gray-600">45 orders this month</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">$24.99</p>
                  <p className="text-xs text-gray-500">⭐ 4.8</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🍕</div>
                  <div>
                    <p className="font-medium text-gray-900">Margherita Pizza</p>
                    <p className="text-sm text-gray-600">38 orders this month</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">$18.50</p>
                  <p className="text-xs text-gray-500">⭐ 4.6</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FoodProviderDashboard;