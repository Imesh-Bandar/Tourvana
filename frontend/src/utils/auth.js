import Cookies from 'js-cookie';

// Authentication utility functions
export const auth = {
  // Check if user is authenticated
  isAuthenticated: () => {
    const token = Cookies.get('auth_token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  },

  // Set user data in localStorage
  setUser: (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
  },

  // Get user role
  getUserRole: () => {
    const user = auth.getCurrentUser();
    return user?.role || null;
  },

  // Check if user has specific role
  hasRole: (role) => {
    const userRole = auth.getUserRole();
    return userRole === role;
  },

  // Check if user has any of the specified roles
  hasAnyRole: (roles) => {
    const userRole = auth.getUserRole();
    return roles.includes(userRole);
  },

  // Clear authentication data
  clearAuth: () => {
    Cookies.remove('auth_token');
    localStorage.removeItem('user');
  },

  // Get auth token
  getToken: () => {
    return Cookies.get('auth_token');
  },
};

// Role constants
export const ROLES = {
  ADMIN: 'admin',
  TOURIST: 'tourist',
  TOUR_GUIDE: 'tour_guide',
  FOOD_PROVIDER: 'food_provider',
  EVENT_MANAGER: 'event_manager',
  HOTEL_MANAGER: 'hotel_manager',
};

// Role display names
export const ROLE_DISPLAY_NAMES = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.TOURIST]: 'Tourist',
  [ROLES.TOUR_GUIDE]: 'Tour Guide',
  [ROLES.FOOD_PROVIDER]: 'Food Provider',
  [ROLES.EVENT_MANAGER]: 'Event Manager',
  [ROLES.HOTEL_MANAGER]: 'Hotel Manager',
};

export default auth;