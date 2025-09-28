import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';

function Dashboard() {
  const { user, logout } = useAuth();

  const getRoleDisplayName = (role) => {
    const displayNames = {
      tourist: 'Tourist',
      tour_guide: 'Tour Guide',
      food_provider: 'Food Provider',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager',
      admin: 'Administrator'
    };
    return displayNames[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      tourist: 'bg-blue-100 text-blue-800',
      tour_guide: 'bg-green-100 text-green-800',
      food_provider: 'bg-yellow-100 text-yellow-800',
      event_manager: 'bg-purple-100 text-purple-800',
      hotel_manager: 'bg-pink-100 text-pink-800',
      admin: 'bg-red-100 text-red-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">
                Welcome back, {user?.name}
              </p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <FaSignOutAlt className="mr-2 h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* User Profile Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-16 w-16 bg-gray-200 rounded-full flex items-center justify-center">
                    {user?.profile_picture ? (
                      <img
                        className="h-16 w-16 rounded-full"
                        src={user.profile_picture}
                        alt={user.name}
                      />
                    ) : (
                      <FaUser className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Your Profile
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {user?.name}
                    </dd>
                    <dd className="text-sm text-gray-500">
                      {user?.email}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Role Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getRoleColor(user?.role)}`}>
                    {getRoleDisplayName(user?.role)}
                  </span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Your Role
                    </dt>
                    <dd className="text-sm text-gray-600 mt-1">
                      {user?.role === 'tourist' && 'Explore and book amazing tours'}
                      {user?.role === 'tour_guide' && 'Provide guided tours and experiences'}
                      {user?.role === 'food_provider' && 'Offer delicious food services'}
                      {user?.role === 'event_manager' && 'Organize memorable events'}
                      {user?.role === 'hotel_manager' && 'Manage hotel accommodations'}
                      {user?.role === 'admin' && 'Manage the platform and users'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Account Status Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`h-3 w-3 rounded-full ${
                    user?.verification_status === 'verified' ? 'bg-green-400' :
                    user?.verification_status === 'pending' ? 'bg-yellow-400' :
                    'bg-red-400'
                  }`}></div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Account Status
                    </dt>
                    <dd className="text-lg font-medium text-gray-900 capitalize">
                      {user?.verification_status || 'Unknown'}
                    </dd>
                    <dd className="text-sm text-gray-500">
                      {user?.verification_status === 'verified' && 'Your account is fully verified'}
                      {user?.verification_status === 'pending' && 'Verification pending'}
                      {user?.verification_status === 'rejected' && 'Account verification was rejected'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Welcome Message */}
        <div className="mt-8 bg-white shadow rounded-lg">
          <div className="p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Welcome to Tourvana!
            </h2>
            <div className="prose text-gray-600">
              {user?.role === 'tourist' && (
                <p>
                  As a tourist, you can explore amazing destinations, book tours with experienced guides,
                  discover local food experiences, and find great accommodations. Start exploring to make
                  your travel dreams come true!
                </p>
              )}
              {user?.role === 'tour_guide' && (
                <div>
                  <p>
                    Welcome to your tour guide dashboard! Here you can manage your tour offerings,
                    view bookings, and connect with travelers looking for authentic experiences.
                  </p>
                  {user?.verification_status === 'pending' && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-yellow-800">
                        Your account is pending verification. Once approved by our admin team,
                        you'll be able to start offering tours to travelers.
                      </p>
                    </div>
                  )}
                </div>
              )}
              {user?.role === 'food_provider' && (
                <div>
                  <p>
                    Welcome to your food provider dashboard! Showcase your culinary offerings
                    and connect with hungry travelers looking for authentic local cuisine.
                  </p>
                  {user?.verification_status === 'pending' && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-yellow-800">
                        Your account is pending verification. Once approved by our admin team,
                        you'll be able to start serving delicious meals to travelers.
                      </p>
                    </div>
                  )}
                </div>
              )}
              {user?.role === 'event_manager' && (
                <div>
                  <p>
                    Welcome to your event manager dashboard! Create and manage amazing events
                    that will make travelers' experiences unforgettable.
                  </p>
                  {user?.verification_status === 'pending' && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-yellow-800">
                        Your account is pending verification. Once approved by our admin team,
                        you'll be able to start organizing events for travelers.
                      </p>
                    </div>
                  )}
                </div>
              )}
              {user?.role === 'hotel_manager' && (
                <div>
                  <p>
                    Welcome to your hotel manager dashboard! Manage your accommodations
                    and provide comfortable stays for travelers from around the world.
                  </p>
                  {user?.verification_status === 'pending' && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-yellow-800">
                        Your account is pending verification. Once approved by our admin team,
                        you'll be able to start welcoming guests to your hotel.
                      </p>
                    </div>
                  )}
                </div>
              )}
              {user?.role === 'admin' && (
                <p>
                  Welcome to the admin dashboard! You have full access to manage users,
                  verify service providers, and oversee the platform operations.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;