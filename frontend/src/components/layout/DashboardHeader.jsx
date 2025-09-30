import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaBell, FaUser, FaSignOutAlt, FaCog, FaHome, FaCalendarAlt, FaMapMarkedAlt, FaUtensils, FaBed } from 'react-icons/fa';

const DashboardHeader = () => {
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/signin');
  };

  const getNavigationItems = () => {
    if (!user) return [];

    const baseItems = [
      { name: 'Home', href: '/', icon: FaHome },
    ];

    switch (user.primary_role) {
      case 'admin':
        return [
          ...baseItems,
          { name: 'Dashboard', href: '/admin/dashboard', icon: FaCog },
          { name: 'Users', href: '/admin/users', icon: FaUser },
          { name: 'Reports', href: '/admin/reports', icon: FaCalendarAlt },
        ];
      case 'tourist':
        return [
          ...baseItems,
          { name: 'Explore', href: '/explore', icon: FaMapMarkedAlt },
          { name: 'Tours', href: '/tours', icon: FaMapMarkedAlt },
          { name: 'Food', href: '/food', icon: FaUtensils },
          { name: 'Events', href: '/events', icon: FaCalendarAlt },
          { name: 'Hotels', href: '/hotels', icon: FaBed },
          { name: 'Bookings', href: '/bookings', icon: FaCalendarAlt },
          { name: 'Messages', href: '/messages', icon: FaBell },
        ];
      case 'tour_guide':
        return [
          ...baseItems,
          { name: 'Tours', href: '/guide/tours', icon: FaMapMarkedAlt },
          { name: 'Bookings', href: '/guide/bookings', icon: FaCalendarAlt },
          { name: 'Profile', href: '/guide/profile', icon: FaUser },
        ];
      case 'food_provider':
        return [
          ...baseItems,
          { name: 'Explore', href: '/explore', icon: FaMapMarkedAlt },
          { name: 'Bookings', href: '/food/bookings', icon: FaCalendarAlt },
          { name: 'Messages', href: '/food/messages', icon: FaBell },
          { name: 'Profile', href: '/food/profile', icon: FaUser },
        ];
      case 'event_manager':
        return [
          ...baseItems,
          { name: 'Events', href: '/events/dashboard', icon: FaCalendarAlt },
          { name: 'Tours', href: '/events/tours', icon: FaMapMarkedAlt },
          { name: 'Foods', href: '/events/foods', icon: FaUtensils },
          { name: 'Hotels', href: '/events/hotels', icon: FaBed },
          { name: 'Profile', href: '/events/profile', icon: FaUser },
        ];
      case 'hotel_manager':
        return [
          ...baseItems,
          { name: 'Tours', href: '/hotel/tours', icon: FaMapMarkedAlt },
          { name: 'Foods', href: '/hotel/foods', icon: FaUtensils },
          { name: 'Events', href: '/hotel/events', icon: FaCalendarAlt },
          { name: 'Hotels', href: '/hotel/hotels', icon: FaBed },
          { name: 'Profile', href: '/hotel/profile', icon: FaUser },
        ];
      default:
        return baseItems;
    }
  };

  const navigationItems = getNavigationItems();

  if (!user) {
    return null; // Don't show header if user is not logged in
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Tourvana</span>
            </Link>
          </div>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Right side items */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
              <FaBell className="w-5 h-5" />
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
              >
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <FaUser className="w-4 h-4" />
                </div>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                  <div className="px-4 py-2 text-sm text-gray-700 border-b">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                    <div className="text-xs text-blue-600 capitalize">{user.primary_role.replace('_', ' ')}</div>
                  </div>
                  
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FaUser className="w-4 h-4 mr-2" />
                    Profile
                  </Link>
                  
                  <Link
                    to="/settings"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FaCog className="w-4 h-4 mr-2" />
                    Settings
                  </Link>
                  
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <FaSignOutAlt className="w-4 h-4 mr-2" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t">
          {navigationItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <item.icon className="w-4 h-4 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default DashboardHeader;