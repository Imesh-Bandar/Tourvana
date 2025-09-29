import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { roleHelpers } from '../../../services/authAPI';

function HeaderComponent() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsProfileMenuOpen(false);
  };

  const handleProfileClick = () => {
    navigate('/profile');
    setIsProfileMenuOpen(false);
  };

  const handleDashboardClick = () => {
    // Navigate to role-specific dashboard
    if (user?.role) {
      switch (user.role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'tour_guide':
          navigate('/guide/dashboard');
          break;
        case 'food_provider':
          navigate('/food-provider/dashboard');
          break;
        case 'event_manager':
          navigate('/event-manager/dashboard');
          break;
        case 'hotel_manager':
          navigate('/hotel-manager/dashboard');
          break;
        default:
          navigate('/dashboard');
      }
    }
    setIsProfileMenuOpen(false);
  };

  const getRoleBasedNavigation = () => {
    if (!user) return [];

    const baseNav = [
      { name: 'Home', href: '/' },
      { name: 'About', href: '/about' }
    ];

    switch (user.role) {
      case 'tourist':
        return [
          ...baseNav,
          { name: 'Tours', href: '/tours' },
          { name: 'Events', href: '/events' },
          { name: 'Food', href: '/food' },
          { name: 'Hotels', href: '/hotels' }
        ];
      case 'tour_guide':
        return [
          ...baseNav,
          { name: 'My Tours', href: '/guide/tours' },
          { name: 'Bookings', href: '/guide/bookings' },
          { name: 'Profile', href: '/guide/profile' }
        ];
      case 'food_provider':
        return [
          ...baseNav,
          { name: 'Menu', href: '/food-provider/menu' },
          { name: 'Orders', href: '/food-provider/orders' },
          { name: 'Packages', href: '/food-provider/packages' }
        ];
      case 'event_manager':
        return [
          ...baseNav,
          { name: 'My Events', href: '/event-manager/events' },
          { name: 'Bookings', href: '/event-manager/bookings' },
          { name: 'Create Event', href: '/event-manager/create' }
        ];
      case 'hotel_manager':
        return [
          ...baseNav,
          { name: 'Rooms', href: '/hotel-manager/rooms' },
          { name: 'Bookings', href: '/hotel-manager/bookings' },
          { name: 'Packages', href: '/hotel-manager/packages' }
        ];
      case 'admin':
        return [
          ...baseNav,
          { name: 'Users', href: '/admin/users' },
          { name: 'Approvals', href: '/admin/approvals' },
          { name: 'Analytics', href: '/admin/analytics' }
        ];
      default:
        return baseNav;
    }
  };

  const navigation = getRoleBasedNavigation();

  if (isLoading) {
    return (
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-8 w-32 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </div>
            <div className="flex items-center">
              <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="text-2xl font-bold text-blue-600">
                Tourvana
              </Link>
            </div>
            <nav className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {user?.profile_picture ? (
                        <img
                          className="h-8 w-8 rounded-full"
                          src={user.profile_picture}
                          alt={user.name}
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                          <span className="text-white text-sm font-medium">
                            {user?.name?.charAt(0)?.toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="hidden md:block">
                      <div className="text-sm font-medium text-gray-700">
                        {user?.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {roleHelpers.getRoleDisplayName(user?.role)}
                      </div>
                    </div>
                    <svg
                      className={`h-4 w-4 text-gray-400 transition-transform ${
                        isProfileMenuOpen ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </button>

                {isProfileMenuOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                    <div className="px-4 py-2 text-sm text-gray-700 border-b">
                      <div className="font-medium">{user?.name}</div>
                      <div className="text-gray-500">{user?.email}</div>
                    </div>
                    <button
                      onClick={handleDashboardClick}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={handleProfileClick}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Profile Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/signin"
                  className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="sm:hidden ml-2">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-500 hover:text-gray-900 p-2 rounded-md"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {isMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="sm:hidden">
            <div className="pt-2 pb-3 space-y-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className="text-gray-500 hover:text-gray-900 block px-3 py-2 rounded-md text-base font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
              {!isAuthenticated && (
                <div className="pt-4 pb-3 border-t border-gray-200">
                  <div className="space-y-1">
                    <Link
                      to="/signin"
                      className="text-gray-500 hover:text-gray-900 block px-3 py-2 rounded-md text-base font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      className="bg-blue-600 hover:bg-blue-700 text-white block px-3 py-2 rounded-md text-base font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Click outside to close profile menu */}
      {isProfileMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsProfileMenuOpen(false)}
        />
      )}
    </header>
  );
}

export default HeaderComponent;