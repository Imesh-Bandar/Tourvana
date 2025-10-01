import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import NotificationSystem from '../NotificationSystem';
import ProfileDropdown from '../ProfileDropdown';

function HeaderComponent() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/signin');
  };

  const getDashboardLink = () => {
    if (!user) return '/';

    // Handle admin role
    if (user.role === 'admin') return '/admin/dashboard';

    // Handle tourist role
    if (user.role === 'tourist') return '/tourist/dashboard';

    // Handle provider roles - map to correct route format
    const roleRouteMap = {
      'food_provider': '/food-provider/dashboard',
      'tour_guide': '/tour-guide/dashboard',
      'event_manager': '/event-manager/dashboard',
      'hotel_manager': '/hotel-manager/dashboard'
    };

    // Return mapped route or fallback to constructed route
    return roleRouteMap[user.role] || `/${user.role.replace('_', '-')}/dashboard`;
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold text-gray-900">
              Touvana
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-gray-900 transition-colors">
              Home
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-gray-900 transition-colors">
              About Us
            </Link>

            {isAuthenticated && user?.role === 'tourist' && (
              <Link
                to="/tourist/book-service"
                className="text-orange-600 hover:text-orange-700 transition-colors font-semibold"
              >
                Book Service
              </Link>
            )}

            {isAuthenticated && (
              <Link
                to={getDashboardLink()}
                className="text-gray-700 hover:text-gray-900 transition-colors font-medium"
              >
                Dashboard
              </Link>
            )}
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <NotificationSystem />
                <ProfileDropdown />
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default HeaderComponent;