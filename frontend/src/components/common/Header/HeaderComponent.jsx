/**
 * ========================================
 * HEADER COMPONENT
 * ========================================
 * 
 * The main navigation bar shown on all pages.
 * Features:
 * - Logo and navigation links
 * - User profile dropdown
 * - Shopping cart (for tourists)
 * - Notifications bell
 * - Chat icon
 * - Mobile responsive menu
 * 
 * Displays different options based on user role:
 * - Tourist: Cart, bookings, profile
 * - Provider: Dashboard, orders, profile  
 * - Admin: Admin panel
 * - Guest: Login/Signup buttons
 */

import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { toast } from 'react-hot-toast';

// Icon imports - visual elements for navigation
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
  ShoppingCartIcon,
  BellIcon,
  ChatBubbleLeftIcon
} from '@heroicons/react/24/outline';

import api from '../../../services/api';
import NotificationBell from '../../Notifications/NotificationBell';
import NotificationList from '../../Notifications/NotificationList';
import socketService from '../../../services/socketService';

const HeaderComponent = () => {
  // Get user info and logout function from auth context
  const { user, logout } = useContext(AuthContext);
  
  // Navigation and location hooks
  const navigate = useNavigate();        // Navigate to different pages
  const location = useLocation();        // Current page location
  
  // State for UI controls
  const [isMenuOpen, setIsMenuOpen] = useState(false);                // Mobile menu toggle
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);  // Profile dropdown
  const [cartCount, setCartCount] = useState(0);                      // Number of items in cart
  const [showNotifications, setShowNotifications] = useState(false);  // Notification panel
  const [isLoading, setIsLoading] = useState(false);                  // Loading state
  const [dropdownHover, setDropdownHover] = useState('');             // Hover state for dropdowns

  // Run when component loads or user changes
  useEffect(() => {
    // Get cart count for display
    fetchCartCount();

    // Connect to real-time notifications (WebSocket)
    if (user) {
      const token = localStorage.getItem('token');
      if (token && !socketService.isConnected()) {
        socketService.connect(token);
      }
    }
  }, [user]);

  /**
   * Handle user logout
   * Logs out user and redirects to home page
   */
  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');  // Go to home page
    } catch (error) {
      toast.error('Error logging out');
    }
  };

  /**
   * Fetch Shopping Cart Count
   * Gets the number of items in user's cart (tourists only)
   */
  const fetchCartCount = async () => {
    try {
      setIsLoading(true);
      
      // Only tourists have shopping carts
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
      setCartCount(0);
      toast.error('Failed to fetch cart items');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Get Dashboard Route Based on User Role
   * Each user type has their own dashboard
   */
  const getDashboardRoute = () => {
    if (!user) return '/';
    
    const role = user.primary_role || user.role;
    
    // Admin and tourist have special routes
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'tourist') return '/tourist/dashboard';
    
    // Provider roles map to their dashboards
    const roleRouteMap = {
      'food_provider': '/food-provider/dashboard',
      'tour_guide': '/tour-guide/dashboard',
      'event_manager': '/event-manager/dashboard',
      'hotel_manager': '/hotel-manager/dashboard'
    };
    
    return roleRouteMap[role] || `/${(role || '').replace('_', '-')}/dashboard`;
  };

  // Navigation menu items (shown on all pages)
  const navigationItems = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Browse Food', href: '/browse/food', icon: null },
    { name: 'Browse Events', href: '/browse/events', icon: null },
    { name: 'Browse Hotels', href: '/browse/hotels', icon: null },
    { name: 'Browse Tours', href: '/browse/tours', icon: null },
    { name: 'About Us', href: '/about', icon: null },
    { name: 'Contact Us', href: '/contact', icon: null },
  ];

  const userNavigationItems = user ? [
    ...navigationItems,
    ...(user.primary_role || user.role === 'tourist' ? [
      { name: 'My Bookings', href: '/tourist/bookings', icon: BookOpenIcon },
      { name: 'Cart', href: '/cart', icon: ShoppingCartIcon }
    ] : [])
  ] : navigationItems;

  const isActivePage = (path) => location.pathname === path;

  return (
    <header className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-4">
        <div className="flex justify-between items-center h-16 lg:h-20 gap-2">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0 min-w-fit">
            <Link to="/" className="flex items-center space-x-2 group">
              <img src="/logo.png" alt="TravelMate Logo" className="h-8 w-auto sm:h-10" />
              {/* <span className="text-xl font-bold text-gray-800 group-hover:text-orange-600 transition-colors">TravelMate</span> */}
            </Link>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden lg:flex items-center space-x-0.5 flex-1 justify-center">
            {userNavigationItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`inline-flex items-center whitespace-nowrap px-1.5 xl:px-2 py-1.5 text-xs font-medium rounded-md transition-all duration-200 flex-shrink-0 ${isActivePage(item.href)
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                  }`}
              >
                {item.icon && <item.icon className="w-3.5 h-3.5 mr-1" />}
                {item.name}
              </Link>
            ))}
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-2 flex-shrink-0">
            {user ? (
              <>
                {/* Chat Icon */}
                <Link
                  to="/chat"
                  className="relative p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-full transition-all duration-200 group"
                  title="Messages"
                  onMouseEnter={() => setDropdownHover('chat')}
                  onMouseLeave={() => setDropdownHover('')}
                >
                  <ChatBubbleLeftIcon className="w-5 h-5 transform group-hover:scale-110 transition-transform duration-200" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
                </Link>

                {/* Notification Bell */}
                <NotificationBell onClick={() => setShowNotifications(true)} />

              </>
            ) : null}

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  onMouseEnter={() => setDropdownHover('profile')}
                  onMouseLeave={() => setDropdownHover('')}
                  className={`flex items-center space-x-1.5 px-2 py-1.5 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200 ${dropdownHover === 'profile' ? 'bg-gray-50 shadow-sm' : ''}`}
                >
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center ring-2 ring-transparent hover:ring-orange-200 transition-all">
                    {user.profile_picture ? (
                      <img src={user.profile_picture} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <UserIcon className="w-4 h-4 text-gray-600" />
                    )}
                  </div>
                  <span className="hidden md:block font-medium text-xs xl:text-sm">{user.name}</span>
                  <ChevronDownIcon className="w-3.5 h-3.5 hidden md:block" />
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-50">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-xs font-semibold text-gray-900 mb-0.5">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.primary_role?.replace('_', ' ')}</p>
                    </div>

                    <div className="py-1.5">
                      <Link
                        to={getDashboardRoute()}
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <HomeIcon className="w-4 h-4 mr-2.5 text-gray-500" />
                        Dashboard
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <CogIcon className="w-4 h-4 mr-2.5 text-gray-500" />
                        Profile Settings
                      </Link>

                      {user.primary_role === 'tourist' && (
                        <>
                          <Link
                            to="/tourist/bookings"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="flex items-center px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <BookOpenIcon className="w-4 h-4 mr-2.5 text-gray-500" />
                            My Bookings
                          </Link>
                          <Link
                            to="/cart"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="flex items-center px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <ShoppingCartIcon className="w-4 h-4 mr-2.5 text-gray-500" />
                            <span className="flex-1">Cart</span>
                            {cartCount > 0 && (
                              <span className="bg-orange-500 text-white text-xs rounded-full px-1.5 py-0.5 font-medium">
                                {cartCount}
                              </span>
                            )}
                          </Link>
                        </>
                      )}

                      {['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].includes(user.primary_role) && (
                        <Link
                          to="/provider/reports"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="flex items-center px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <svg className="w-4 h-4 mr-2.5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                          </svg>
                          Reports
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-gray-100 pt-1.5 mt-1.5">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center w-full px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <ArrowRightOnRectangleIcon className="w-4 h-4 mr-2.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/signin"
                  className="group px-3 py-1.5 text-xs xl:text-sm font-medium text-gray-700 hover:text-orange-600 transition-all duration-200 relative"
                  onMouseEnter={() => setDropdownHover('signin')}
                  onMouseLeave={() => setDropdownHover('')}
                >
                  Sign In
                  <span className={`absolute bottom-0 left-1/2 w-0 h-0.5 bg-orange-500 transition-all duration-300 transform -translate-x-1/2 ${dropdownHover === 'signin' ? 'w-1/2' : ''}`}></span>
                </Link>
                <Link
                  to="/signup"
                  className={`relative px-4 py-1.5 bg-orange-500 text-white text-xs xl:text-sm font-medium rounded-lg transition-all duration-300 ${dropdownHover === 'signup' ? 'bg-orange-600 shadow-lg scale-105' : 'hover:bg-orange-600 hover:shadow-md'}`}
                  onMouseEnter={() => setDropdownHover('signup')}
                  onMouseLeave={() => setDropdownHover('')}
                >
                  <span className="relative z-10">Sign Up</span>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-1.5 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? (
                <XMarkIcon className="w-5 h-5 transform rotate-0 transition-transform duration-200" />
              ) : (
                <Bars3Icon className="w-5 h-5 transform rotate-0 transition-transform duration-200" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-3 mt-1 mb-1">
            <nav className="space-y-1">
              {userNavigationItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${isActivePage(item.href)
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                    }`}
                >
                  {item.icon && <item.icon className="w-4 h-4 mr-2.5" />}
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Click outside to close dropdowns */}
      {isProfileMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsProfileMenuOpen(false)} />
      )}

      {/* Notification Panel */}
      {showNotifications && (
        <NotificationList onClose={() => setShowNotifications(false)} />
      )}
    </header>
  );
};

export default HeaderComponent;