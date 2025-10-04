import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
  UserIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  ArrowRightOnRectangleIcon,
  CogIcon,
  BookOpenIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  ShoppingCartIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api'; // Adjust the import based on your project structure
import { useTheme } from '../../../context/ThemeContext';

const HeaderComponent = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Fetch cart count on mount
    fetchCartCount();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Error logging out');
    }
  };

  // Update the fetchCartCount function to handle errors gracefully
  const fetchCartCount = async () => {
    try {
      // Only fetch cart count if user is a tourist
      if (user && (user.primary_role === 'tourist' || user.role === 'tourist')) {
        const response = await api.cart.getCartCount();
        if (response.success) {
          setCartCount(response.data.count || 0);
        }
      } else {
        setCartCount(0);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
      // Don't show error toast here - just fail silently
      setCartCount(0);
    }
  };

  const getDashboardRoute = () => {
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

  const navigationItems = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Browse Food', href: '/browse/food', icon: null },
    { name: 'Browse Events', href: '/browse/events', icon: null },
    { name: 'Browse Hotels', href: '/browse/hotels', icon: null },
    { name: 'Browse Tours', href: '/browse/tours', icon: null },
    { name: 'All Providers', href: '/providers', icon: MagnifyingGlassIcon },
  ];

  // Add user-specific navigation items
  const userNavigationItems = user ? [
    ...navigationItems,
    ...(user.primary_role === 'tourist' ? [
      { name: 'My Bookings', href: '/tourist/bookings', icon: BookOpenIcon },
      { name: 'Cart', href: '/cart', icon: ShoppingCartIcon }
    ] : [])
  ] : navigationItems;

  const isActivePage = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">T</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">Tourvana</span>
            </Link>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex space-x-8">
            {userNavigationItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActivePage(item.href)
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                  }`}
              >
                {item.icon && <item.icon className="w-4 h-4 mr-2" />}
                {item.name}
              </Link>
            ))}
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Theme toggle */}
            <div className="hidden md:flex items-center">
              <button
                aria-label="Toggle theme"
                onClick={toggleTheme}
                className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors text-gray-700 hover:text-orange-600 hover:bg-gray-50"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? (
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 mr-2">
                      <path d="M21.752 15.002A9.718 9.718 0 0 1 12 21.75 9.75 9.75 0 0 1 8.25 3a.75.75 0 0 1 .835.989 8.251 8.251 0 0 0 10.926 10.926.75.75 0 0 1 .989.835 9.842 9.842 0 0 1-.248 1.252Z" />
                    </svg>
                    Dark
                  </span>
                ) : (
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 mr-2">
                      <path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0V3A.75.75 0 0 1 12 2.25Zm5.657 3.093a.75.75 0 0 1 1.06 0l1.06 1.06a.75.75 0 0 1-1.06 1.061l-1.06-1.06a.75.75 0 0 1 0-1.061ZM12 18.75a.75.75 0 0 1 .75.75V21a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Zm-7.5-6a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5H5.25a.75.75 0 0 1-.75-.75Zm12.75 0a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75ZM6.343 5.343a.75.75 0 0 1 0 1.06L5.282 7.464a.75.75 0 1 1-1.06-1.06l1.06-1.061a.75.75 0 0 1 1.06 0Zm10.607 10.607a.75.75 0 0 1 0 1.061l-1.06 1.06a.75.75 0 1 1-1.061-1.06l1.061-1.061a.75.75 0 0 1 1.06 0ZM12 6.75A5.25 5.25 0 1 0 17.25 12 5.257 5.257 0 0 0 12 6.75Z" clipRule="evenodd" />
                    </svg>
                    Light
                  </span>
                )}
              </button>
            </div>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors"
                >
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    {user.profile_picture ? (
                      <img
                        src={user.profile_picture}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="hidden md:block font-medium">{user.name}</span>
                  <ChevronDownIcon className="w-4 h-4" />
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user.primary_role?.replace('_', ' ')}
                      </p>
                    </div>

                    <Link
                      to={getDashboardRoute()}
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <HomeIcon className="w-4 h-4 mr-3" />
                      Dashboard
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <CogIcon className="w-4 h-4 mr-3" />
                      Profile Settings
                    </Link>

                    {user.primary_role === 'tourist' && (
                      <>
                        <Link
                          to="/tourist/bookings"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <BookOpenIcon className="w-4 h-4 mr-3" />
                          My Bookings
                        </Link>
                        <Link
                          to="/cart"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <ShoppingCartIcon className="w-4 h-4 mr-3" />
                          Cart {cartCount > 0 && <span className="ml-1 bg-orange-500 text-white text-xs rounded-full px-2 py-0.5">{cartCount}</span>}
                        </Link>
                      </>
                    )}

                    {/* Provider Reports Link - Only visible to providers */}
                    {['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].includes(user.primary_role) && (
                      <Link
                        to="/provider/reports"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <svg className="w-4 h-4 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                        </svg>
                        Reports
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/signin"
                  className="text-gray-700 hover:text-orange-600 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:text-gray-900 transition-colors"
            >
              {isMenuOpen ? (
                <XMarkIcon className="w-6 h-6" />
              ) : (
                <Bars3Icon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="space-y-2">
              {userNavigationItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2 text-base font-medium rounded-md transition-colors ${isActivePage(item.href)
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                    }`}
                >
                  {item.name}
                </Link>
              ))}
              {/* Theme controls on mobile */}
              <div className="flex items-center gap-2 px-3 pt-2">
                <button
                  onClick={() => setTheme('light')}
                  className={`flex-1 px-3 py-2 rounded-md text-sm font-medium border ${theme === 'light' ? 'bg-orange-500 text-white border-orange-600' : 'bg-gray-100 text-gray-700 border-gray-300'}`}
                >
                  Light
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`flex-1 px-3 py-2 rounded-md text-sm font-medium border ${theme === 'dark' ? 'bg-orange-500 text-white border-orange-600' : 'bg-gray-100 text-gray-700 border-gray-300'}`}
                >
                  Dark
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>

      {/* Click outside to close dropdowns */}
      {isProfileMenuOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsProfileMenuOpen(false)}
        />
      )}
    </header>
  );
};

export default HeaderComponent;