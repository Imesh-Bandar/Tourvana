import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getRoleIcon = (role) => {
    const icons = {
      tourist: '🧳',
      tour_guide: '🗺️',
      food_provider: '🍽️',
      event_manager: '🎉',
      hotel_manager: '🏨',
      admin: '👑'
    };
    return icons[role] || '👤';
  };

  const getRoleDisplayName = (role) => {
    const names = {
      tourist: 'Tourist',
      tour_guide: 'Tour Guide',
      food_provider: 'Food Provider',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager',
      admin: 'Administrator'
    };
    return names[role] || role;
  };

  const getWelcomeMessage = (role) => {
    const messages = {
      tourist: 'Ready to explore amazing destinations?',
      tour_guide: 'Ready to guide amazing adventures?',
      food_provider: 'Ready to serve delicious experiences?',
      event_manager: 'Ready to create memorable events?',
      hotel_manager: 'Ready to provide comfortable stays?',
      admin: 'Welcome to the admin dashboard'
    };
    return messages[role] || 'Welcome to Tourvana!';
  };

  const getQuickActions = (role) => {
    const actions = {
      tourist: [
        { title: 'Find Tour Guides', description: 'Discover local experts', action: () => navigate('/tour-guides') },
        { title: 'Book Experiences', description: 'Reserve activities', action: () => navigate('/experiences') },
        { title: 'Find Hotels', description: 'Book accommodations', action: () => navigate('/hotels') },
        { title: 'My Bookings', description: 'View your reservations', action: () => navigate('/my-bookings') }
      ],
      tour_guide: [
        { title: 'Manage Profile', description: 'Update your information', action: () => navigate('/profile') },
        { title: 'View Bookings', description: 'See your schedule', action: () => navigate('/my-bookings') },
        { title: 'Earnings', description: 'Track your income', action: () => navigate('/earnings') },
        { title: 'Reviews', description: 'View customer feedback', action: () => navigate('/reviews') }
      ],
      food_provider: [
        { title: 'Manage Menu', description: 'Update food items', action: () => navigate('/menu') },
        { title: 'View Orders', description: 'Process customer orders', action: () => navigate('/orders') },
        { title: 'Manage Packages', description: 'Create meal packages', action: () => navigate('/packages') },
        { title: 'Analytics', description: 'View business insights', action: () => navigate('/analytics') }
      ],
      event_manager: [
        { title: 'Manage Events', description: 'Create and edit events', action: () => navigate('/events') },
        { title: 'Event Bookings', description: 'View reservations', action: () => navigate('/event-bookings') },
        { title: 'Calendar', description: 'Schedule management', action: () => navigate('/calendar') },
        { title: 'Reports', description: 'Event analytics', action: () => navigate('/reports') }
      ],
      hotel_manager: [
        { title: 'Manage Rooms', description: 'Update room inventory', action: () => navigate('/rooms') },
        { title: 'Reservations', description: 'View bookings', action: () => navigate('/reservations') },
        { title: 'Guest Management', description: 'Handle check-ins/outs', action: () => navigate('/guests') },
        { title: 'Revenue', description: 'Track earnings', action: () => navigate('/revenue') }
      ],
      admin: [
        { title: 'User Management', description: 'Manage all users', action: () => navigate('/admin/users') },
        { title: 'Verify Providers', description: 'Approve service providers', action: () => navigate('/admin/verify') },
        { title: 'System Analytics', description: 'Platform insights', action: () => navigate('/admin/analytics') },
        { title: 'Reports', description: 'Generate reports', action: () => navigate('/admin/reports') }
      ]
    };
    return actions[role] || [];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <span className="text-3xl mr-3">{getRoleIcon(user?.role)}</span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {user?.name}!
                </h1>
                <p className="text-sm text-gray-600">
                  {getRoleDisplayName(user?.role)} • {getWelcomeMessage(user?.role)}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Status Card */}
        <div className="bg-white overflow-hidden shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">{getRoleIcon(user?.role)}</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Account Status</dt>
                  <dd className="flex items-center">
                    <div className="text-lg font-medium text-gray-900">
                      {user?.verification_status === 'verified' ? (
                        <span className="text-green-600">✅ Verified</span>
                      ) : user?.verification_status === 'pending' ? (
                        <span className="text-yellow-600">⏳ Pending Verification</span>
                      ) : (
                        <span className="text-red-600">❌ Not Verified</span>
                      )}
                    </div>
                  </dd>
                </dl>
              </div>
            </div>
            {user?.verification_status === 'pending' && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  Your account is pending verification. You'll receive an email once approved.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {getQuickActions(user?.role).map((action, index) => (
              <div
                key={index}
                onClick={action.action}
                className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-200 hover:border-blue-300"
              >
                <h3 className="text-lg font-medium text-gray-900 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="text-center py-8">
              <span className="text-4xl mb-4 block">📊</span>
              <p className="text-gray-500">Activity tracking coming soon...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;