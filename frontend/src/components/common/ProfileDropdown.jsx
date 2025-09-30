import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  UserIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';

const ProfileDropdown = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/signin');
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      navigate('/signin');
    }
  };

  const getProfilePath = () => {
    if (!user?.primary_role) return '/profile';
    
    const rolePathMap = {
      'tourist': '/tourist/profile',
      'tour_guide': '/tour-guide/profile',
      'food_provider': '/food-provider/profile',
      'event_manager': '/event-manager/profile',
      'hotel_manager': '/hotel-manager/profile',
      'admin': '/admin/profile'
    };
    
    return rolePathMap[user.primary_role] || '/profile';
  };

  const getDashboardPath = () => {
    if (!user?.primary_role) return '/';
    
    const rolePathMap = {
      'tourist': '/tourist/dashboard',
      'tour_guide': '/tour-guide/dashboard',
      'food_provider': '/food-provider/dashboard',
      'event_manager': '/event-manager/dashboard',
      'hotel_manager': '/hotel-manager/dashboard',
      'admin': '/admin/dashboard'
    };
    
    return rolePathMap[user.primary_role] || '/';
  };

  const getRoleDisplayName = () => {
    const roleNames = {
      'tourist': 'Tourist',
      'tour_guide': 'Tour Guide',
      'food_provider': 'Food Provider',
      'event_manager': 'Event Manager',
      'hotel_manager': 'Hotel Manager',
      'admin': 'Administrator'
    };
    
    return roleNames[user?.primary_role] || 'User';
  };

  if (!user) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
      >
        {/* Profile Picture */}
        <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
          {user.profile_picture ? (
            <img
              src={user.profile_picture}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <UserCircleIcon className="w-6 h-6 text-gray-500" />
          )}
        </div>
        
        {/* User Name and Role (hidden on mobile) */}
        <div className="hidden md:block text-left">
          <div className="text-sm font-medium text-gray-900 truncate max-w-32">
            {user.name || 'User'}
          </div>
          <div className="text-xs text-gray-500">
            {getRoleDisplayName()}
          </div>
        </div>
        
        {/* Dropdown Arrow */}
        <ChevronDownIcon 
          className={`w-4 h-4 text-gray-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
          {/* User Info Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                {user.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserCircleIcon className="w-8 h-8 text-gray-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {user.name || 'User'}
                </div>
                <div className="text-sm text-gray-500 truncate">
                  {user.email}
                </div>
                <div className="text-xs text-orange-600 font-medium">
                  {getRoleDisplayName()}
                </div>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-1">
            {/* Dashboard */}
            <button
              onClick={() => {
                navigate(getDashboardPath());
                setIsOpen(false);
              }}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Cog6ToothIcon className="w-4 h-4 mr-3 text-gray-500" />
              Dashboard
            </button>

            {/* Profile */}
            <button
              onClick={() => {
                navigate(getProfilePath());
                setIsOpen(false);
              }}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <UserIcon className="w-4 h-4 mr-3 text-gray-500" />
              Edit Profile
            </button>

            {/* Divider */}
            <div className="border-t border-gray-100 my-1"></div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3 text-red-500" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;