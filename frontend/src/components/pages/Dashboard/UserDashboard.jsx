import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getRoleDisplay = (role) => {
    return role?.replace('_', ' ').charAt(0).toUpperCase() + role?.slice(1).replace('_', ' ');
  };

  const getRoleSpecificInfo = () => {
    if (!user) return null;

    switch (user.role) {
      case 'tourist':
        return (
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Tourist Information</h3>
            <p className="text-sm text-blue-700">Nationality: {user.tourist?.nationality}</p>
            <p className="text-sm text-blue-700">Preferred Language: {user.tourist?.preferred_language}</p>
            <p className="text-sm text-blue-700">Interests: {user.tourist?.interests?.join(', ')}</p>
          </div>
        );
      case 'food_provider':
        return (
          <div className="bg-orange-50 p-4 rounded-lg">
            <h3 className="font-semibold text-orange-900 mb-2">Food Provider Information</h3>
            <p className="text-sm text-orange-700">Business: {user.food_provider?.business_name}</p>
            <p className="text-sm text-orange-700">Cuisine Types: {user.food_provider?.cuisine_type?.join(', ')}</p>
            <p className="text-sm text-orange-700">License: {user.food_provider?.license_number}</p>
            <p className="text-sm text-orange-700">Delivery Areas: {user.food_provider?.delivery_areas?.join(', ')}</p>
          </div>
        );
      case 'tour_guide':
        return (
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-green-900 mb-2">Tour Guide Information</h3>
            <p className="text-sm text-green-700">Experience: {user.tour_guide?.experience_level}</p>
            <p className="text-sm text-green-700">Languages: {user.tour_guide?.languages_spoken?.join(', ')}</p>
            <p className="text-sm text-green-700">License: {user.tour_guide?.license_number}</p>
            <p className="text-sm text-green-700">Hourly Rate: ${user.tour_guide?.hourly_rate}</p>
            <p className="text-sm text-green-700">Specializations: {user.tour_guide?.specializations?.join(', ')}</p>
          </div>
        );
      case 'hotel_manager':
        return (
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="font-semibold text-purple-900 mb-2">Hotel Manager Information</h3>
            <p className="text-sm text-purple-700">Hotel: {user.hotel_manager?.hotel_name}</p>
            <p className="text-sm text-purple-700">License: {user.hotel_manager?.license_number}</p>
            <p className="text-sm text-purple-700">Facilities: {user.hotel_manager?.facilities?.join(', ')}</p>
          </div>
        );
      case 'event_manager':
        return (
          <div className="bg-pink-50 p-4 rounded-lg">
            <h3 className="font-semibold text-pink-900 mb-2">Event Manager Information</h3>
            <p className="text-sm text-pink-700">Organization: {user.event_manager?.organization_name}</p>
            <p className="text-sm text-pink-700">License: {user.event_manager?.license_number}</p>
            <p className="text-sm text-pink-700">Event Categories: {user.event_manager?.event_categories?.join(', ')}</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">User Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {user?.name}
              </span>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profile Information */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Name</label>
                <p className="text-lg">{user?.name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-lg">{user?.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Contact Number</label>
                <p className="text-lg">{user?.contact_number}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Account Type</label>
                <p className="text-lg capitalize">{getRoleDisplay(user?.role)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Account Status</label>
                <span className={`px-2 py-1 text-sm rounded-full ${
                  user?.status === 'approved' 
                    ? 'bg-green-100 text-green-800' 
                    : user?.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {user?.status || 'Active'}
                </span>
              </div>
            </div>
          </div>

          {/* Role-specific Information */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Role Information</h2>
            {getRoleSpecificInfo()}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 text-center bg-blue-50 hover:bg-blue-100 rounded-lg transition">
              <span className="block text-2xl mb-2">📝</span>
              <span className="text-sm font-medium">Edit Profile</span>
            </button>
            <button className="p-4 text-center bg-green-50 hover:bg-green-100 rounded-lg transition">
              <span className="block text-2xl mb-2">📊</span>
              <span className="text-sm font-medium">View Stats</span>
            </button>
            <button className="p-4 text-center bg-purple-50 hover:bg-purple-100 rounded-lg transition">
              <span className="block text-2xl mb-2">🔔</span>
              <span className="text-sm font-medium">Notifications</span>
            </button>
            <button className="p-4 text-center bg-yellow-50 hover:bg-yellow-100 rounded-lg transition">
              <span className="block text-2xl mb-2">⚙️</span>
              <span className="text-sm font-medium">Settings</span>
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-6 bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <div className="text-center text-gray-500 py-8">
            <p>No recent activity to display</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;