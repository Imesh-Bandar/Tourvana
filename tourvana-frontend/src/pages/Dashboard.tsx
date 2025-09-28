import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  UserCircleIcon, 
  MapPinIcon, 
  CalendarIcon, 
  CurrencyDollarIcon,
  HomeIcon,
  ShoppingBagIcon,
  UsersIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'tourist':
        return <MapPinIcon className="h-8 w-8 text-blue-600" />;
      case 'tour_guide':
        return <UsersIcon className="h-8 w-8 text-green-600" />;
      case 'food_provider':
        return <ShoppingBagIcon className="h-8 w-8 text-orange-600" />;
      case 'hotel_manager':
        return <HomeIcon className="h-8 w-8 text-purple-600" />;
      case 'event_manager':
        return <CalendarIcon className="h-8 w-8 text-pink-600" />;
      default:
        return <UserCircleIcon className="h-8 w-8 text-gray-600" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'tourist':
        return 'bg-blue-100 text-blue-800';
      case 'tour_guide':
        return 'bg-green-100 text-green-800';
      case 'food_provider':
        return 'bg-orange-100 text-orange-800';
      case 'hotel_manager':
        return 'bg-purple-100 text-purple-800';
      case 'event_manager':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getQuickActions = () => {
    switch (user?.role) {
      case 'tourist':
        return [
          { label: 'Browse Tours', icon: MapPinIcon, color: 'bg-blue-500' },
          { label: 'Find Hotels', icon: HomeIcon, color: 'bg-purple-500' },
          { label: 'Discover Food', icon: ShoppingBagIcon, color: 'bg-orange-500' },
          { label: 'View Events', icon: CalendarIcon, color: 'bg-pink-500' },
        ];
      case 'tour_guide':
        return [
          { label: 'Manage Tours', icon: MapPinIcon, color: 'bg-green-500' },
          { label: 'View Bookings', icon: CalendarIcon, color: 'bg-blue-500' },
          { label: 'Update Profile', icon: UserCircleIcon, color: 'bg-purple-500' },
          { label: 'Earnings', icon: CurrencyDollarIcon, color: 'bg-yellow-500' },
        ];
      case 'food_provider':
        return [
          { label: 'Menu Management', icon: ShoppingBagIcon, color: 'bg-orange-500' },
          { label: 'Orders', icon: CalendarIcon, color: 'bg-blue-500' },
          { label: 'Packages', icon: UsersIcon, color: 'bg-green-500' },
          { label: 'Analytics', icon: ChartBarIcon, color: 'bg-purple-500' },
        ];
      case 'hotel_manager':
        return [
          { label: 'Room Management', icon: HomeIcon, color: 'bg-purple-500' },
          { label: 'Reservations', icon: CalendarIcon, color: 'bg-blue-500' },
          { label: 'Guest Services', icon: UsersIcon, color: 'bg-green-500' },
          { label: 'Revenue', icon: CurrencyDollarIcon, color: 'bg-yellow-500' },
        ];
      case 'event_manager':
        return [
          { label: 'Event Calendar', icon: CalendarIcon, color: 'bg-pink-500' },
          { label: 'Bookings', icon: UsersIcon, color: 'bg-blue-500' },
          { label: 'Equipment', icon: ShoppingBagIcon, color: 'bg-orange-500' },
          { label: 'Reports', icon: ChartBarIcon, color: 'bg-purple-500' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-white">T</span>
                </div>
                <span className="ml-2 text-xl font-bold text-gray-900">Tourvana</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-gray-700 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* User Profile Card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  {getRoleIcon(user?.role || '')}
                </div>
                <div className="ml-4">
                  <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
                  <p className="text-gray-600">{user?.email}</p>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user?.role || '')}`}>
                      {user?.role?.replace('_', ' ').toUpperCase()}
                    </span>
                    {user?.verification_status && (
                      <span className={`ml-2 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        user.verification_status === 'verified' 
                          ? 'bg-green-100 text-green-800' 
                          : user.verification_status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.verification_status.toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                Edit Profile
              </button>
            </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {getQuickActions().map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={index}
                    className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full ${action.color} mb-4`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h4 className="text-sm font-medium text-gray-900">{action.label}</h4>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                </div>
                <CalendarIcon className="h-8 w-8 text-gray-400" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Services</p>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                </div>
                <ChartBarIcon className="h-8 w-8 text-gray-400" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Member Since</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Today'}
                  </p>
                </div>
                <UserCircleIcon className="h-8 w-8 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};