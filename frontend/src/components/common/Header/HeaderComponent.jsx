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
  ShoppingCartIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  MapIcon,
  ShoppingBagIcon,
  TicketIcon,
  SparklesIcon,
  InformationCircleIcon,
  PhoneIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import api from '../../../services/api';

const HeaderComponent = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isBrowseMenuOpen, setIsBrowseMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    fetchCartCount();
  }, [user]);

  useEffect(() => {
    // Close menus on route change
    setIsMenuOpen(false);
    setIsProfileMenuOpen(false);
    setIsBrowseMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Error logging out');
    }
  };

  const fetchCartCount = async () => {
    try {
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
    }
  };

  const getDashboardRoute = () => {
    if (!user) return '/';
    const role = user.primary_role || user.role;
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'tourist') return '/tourist/dashboard';
    const roleRouteMap = {
      'food_provider': '/food-provider/dashboard',
      'tour_guide': '/tour-guide/dashboard',
      'event_manager': '/event-manager/dashboard',
      'hotel_manager': '/hotel-manager/dashboard'
    };
    return roleRouteMap[role] || `/${(role || '').replace('_', '-')}/dashboard`;
  };

  const browseCategories = [
    { 
      name: 'Food & Dining', 
      href: '/browse/food', 
      icon: ShoppingBagIcon,
      description: 'Browse restaurants, food packages & menus'
    },
    { 
      name: 'Tours & Guides', 
      href: '/browse/tours', 
      icon: MapIcon,
      description: 'Explore tours and local experiences'
    },
    { 
      name: 'Hotels & Stays', 
      href: '/browse/hotels', 
      icon: BuildingStorefrontIcon,
      description: 'Find accommodations and hotels'
    },
    { 
      name: 'Events & Activities', 
      href: '/browse/events', 
      icon: TicketIcon,
      description: 'Book events, concerts & workshops'
    },
    { 
      name: 'Food Packages', 
      href: '/food-packages', 
      icon: ShoppingBagIcon,
      description: 'Special food package deals'
    },
  ];

  const isActivePage = (path) => location.pathname === path;

  const isBrowseActive = () => {
    return browseCategories.some(cat => location.pathname.startsWith(cat.href));
  };

  return (
    <header className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 lg:h-20">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-orange-500 to-pink-500 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg">
                <span className="text-white font-bold text-xl lg:text-2xl">T</span>
              </div>
              <span className="text-xl lg:text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent hidden sm:block">
                Tourvana
              </span>
            </Link>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden lg:flex items-center space-x-1">
            {/* Home Link */}
            <Link
              to="/"
              className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActivePage('/')
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
              }`}
            >
              <HomeIcon className="w-4 h-4 mr-2" />
              Home
            </Link>

            {/* Browse Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsBrowseMenuOpen(!isBrowseMenuOpen)}
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isBrowseActive()
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                }`}
              >
                <SparklesIcon className="w-4 h-4 mr-2" />
                Browse Services
                <ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${isBrowseMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Browse Dropdown Menu */}
              {isBrowseMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                  {browseCategories.map((category) => (
                    <Link
                      key={category.name}
                      to={category.href}
                      onClick={() => setIsBrowseMenuOpen(false)}
                      className="flex items-start px-4 py-3 hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition-colors">
                        <category.icon className="w-5 h-5 text-orange-600" />
                      </div>
                      <div className="ml-3 flex-1">
                        <p className="text-sm font-semibold text-gray-900 group-hover:text-orange-600">
                          {category.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{category.description}</p>
                      </div>
                    </Link>
                  ))}
                  
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <Link
                      to="/tourist/book-service"
                      onClick={() => setIsBrowseMenuOpen(false)}
                      className="flex items-center px-4 py-2 text-sm font-medium text-orange-600 hover:bg-orange-50 transition-colors"
                    >
                      <MagnifyingGlassIcon className="w-4 h-4 mr-2" />
                      View All Services
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Additional Links */}
            <Link
              to="/about"
              className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActivePage('/about')
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
              }`}
            >
              <InformationCircleIcon className="w-4 h-4 mr-2" />
              About
            </Link>

            <Link
              to="/contact"
              className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActivePage('/contact')
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
              }`}
            >
              <PhoneIcon className="w-4 h-4 mr-2" />
              Contact
            </Link>

            {/* Tourist-specific: My Bookings */}
            {user && user.primary_role === 'tourist' && (
              <Link
                to="/tourist/dashboard"
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActivePage('/tourist/dashboard') || isActivePage('/tourist/bookings')
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                }`}
              >
                <BookOpenIcon className="w-4 h-4 mr-2" />
                My Bookings
              </Link>
            )}

            {/* Tourist-specific: Cart */}
            {user && user.primary_role === 'tourist' && (
              <Link
                to="/cart"
                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 relative ${
                  isActivePage('/cart')
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-700 hover:text-orange-600 hover:bg-gray-50'
                }`}
              >
                <ShoppingCartIcon className="w-4 h-4 mr-2" />
                Cart
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-pink-400 rounded-full flex items-center justify-center ring-2 ring-white shadow-md">
                    {user.profile_picture ? (
                      <img src={user.profile_picture} alt={user.name} className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <UserIcon className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-semibold text-gray-900 leading-none">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize leading-none mt-0.5">
                      {user.primary_role?.replace('_', ' ')}
                    </p>
                  </div>
                  <ChevronDownIcon className={`w-4 h-4 transition-transform hidden md:block ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Dropdown */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-pink-50">
                      <p className="text-sm font-bold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-600 capitalize">{user.primary_role?.replace('_', ' ')}</p>
                      <p className="text-xs text-gray-500 mt-1">{user.email}</p>
                    </div>

                    <div className="py-2">
                      <Link
                        to={getDashboardRoute()}
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <HomeIcon className="w-5 h-5 mr-3 text-orange-500" />
                        Dashboard
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <CogIcon className="w-5 h-5 mr-3 text-gray-500" />
                        Profile Settings
                      </Link>

                      {user.primary_role === 'tourist' && (
                        <>
                          <Link
                            to="/tourist/dashboard"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <BookOpenIcon className="w-5 h-5 mr-3 text-blue-500" />
                            My Bookings
                          </Link>
                          <Link
                            to="/cart"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <ShoppingCartIcon className="w-5 h-5 mr-3 text-green-500" />
                            <span className="flex-1">Shopping Cart</span>
                            {cartCount > 0 && (
                              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 font-bold">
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
                          className="flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <ChartBarIcon className="w-5 h-5 mr-3 text-purple-500" />
                          Reports & Analytics
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-gray-100 pt-2 mt-2">
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/signin" 
                  className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-orange-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  to="/signup" 
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-sm font-semibold rounded-lg hover:from-orange-600 hover:to-pink-600 transition-all shadow-md hover:shadow-lg"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4">
            <nav className="space-y-1">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors ${
                  isActivePage('/') ? 'text-orange-600 bg-orange-50' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <HomeIcon className="w-5 h-5 mr-3" />
                Home
              </Link>

              {/* Browse Categories in Mobile */}
              <div className="px-4 py-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Browse Services</p>
                {browseCategories.map((category) => (
                  <Link
                    key={category.name}
                    to={category.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center py-2.5 text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors"
                  >
                    <category.icon className="w-5 h-5 mr-3 text-gray-400" />
                    {category.name}
                  </Link>
                ))}
              </div>

              <Link
                to="/about"
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors ${
                  isActivePage('/about') ? 'text-orange-600 bg-orange-50' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <InformationCircleIcon className="w-5 h-5 mr-3" />
                About Us
              </Link>

              <Link
                to="/contact"
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors ${
                  isActivePage('/contact') ? 'text-orange-600 bg-orange-50' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <PhoneIcon className="w-5 h-5 mr-3" />
                Contact Us
              </Link>

              {user && user.primary_role === 'tourist' && (
                <>
                  <div className="border-t border-gray-200 my-2"></div>
                  <Link
                    to="/tourist/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors ${
                      isActivePage('/tourist/dashboard') ? 'text-orange-600 bg-orange-50' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <BookOpenIcon className="w-5 h-5 mr-3" />
                    My Bookings
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors ${
                      isActivePage('/cart') ? 'text-orange-600 bg-orange-50' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <ShoppingCartIcon className="w-5 h-5 mr-3" />
                    Cart {cartCount > 0 && <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{cartCount}</span>}
                  </Link>
                </>
              )}

              {user && (
                <>
                  <div className="border-t border-gray-200 my-2"></div>
                  <Link
                    to={getDashboardRoute()}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <HomeIcon className="w-5 h-5 mr-3" />
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center px-4 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <CogIcon className="w-5 h-5 mr-3" />
                    Profile Settings
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>

      {/* Click outside to close dropdowns */}
      {(isProfileMenuOpen || isBrowseMenuOpen) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setIsProfileMenuOpen(false);
            setIsBrowseMenuOpen(false);
          }} 
        />
      )}
    </header>
  );
};

export default HeaderComponent;
