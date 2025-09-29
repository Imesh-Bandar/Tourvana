// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Important for cookies
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};

// Authentication API functions
export const authAPI = {
  // Register a new user
  register: async (userData) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // Login user
  login: async (email, password) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // Logout user
  logout: async () => {
    return apiRequest('/auth/logout', {
      method: 'POST',
    });
  },

  // Get current user
  getCurrentUser: async () => {
    return apiRequest('/auth/me');
  },

  // Update user profile
  updateProfile: async (profileData) => {
    return apiRequest('/auth/edit/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  // Forgot password
  forgotPassword: async (email) => {
    return apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // Reset password
  resetPassword: async (token, password) => {
    return apiRequest(`/auth/reset-password/${token}`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  // Debug route (for development)
  debug: async () => {
    return apiRequest('/auth/debug');
  },
};

// Role-based access helpers
export const roleHelpers = {
  // Check if user has specific role
  hasRole: (user, role) => {
    return user && user.role === role;
  },

  // Check if user has any of the specified roles
  hasAnyRole: (user, roles) => {
    return user && roles.includes(user.role);
  },

  // Check if user is admin
  isAdmin: (user) => {
    return user && user.role === 'admin';
  },

  // Check if user is tourist
  isTourist: (user) => {
    return user && user.role === 'tourist';
  },

  // Check if user is tour guide
  isTourGuide: (user) => {
    return user && user.role === 'tour_guide';
  },

  // Check if user is food provider
  isFoodProvider: (user) => {
    return user && user.role === 'food_provider';
  },

  // Check if user is event manager
  isEventManager: (user) => {
    return user && user.role === 'event_manager';
  },

  // Check if user is hotel manager
  isHotelManager: (user) => {
    return user && user.role === 'hotel_manager';
  },

  // Get role display name
  getRoleDisplayName: (role) => {
    const roleNames = {
      tourist: 'Tourist',
      tour_guide: 'Tour Guide',
      food_provider: 'Food Provider',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager',
      admin: 'Administrator'
    };
    return roleNames[role] || role;
  },

  // Get role description
  getRoleDescription: (role) => {
    const descriptions = {
      tourist: 'A traveler using the platform to find tours and experiences',
      tour_guide: 'A professional guide providing tours and experiences',
      food_provider: 'A business offering food services to tourists',
      event_manager: 'A professional organizing events for tourists',
      hotel_manager: 'A professional managing hotel accommodations',
      admin: 'Platform administrator with full access'
    };
    return descriptions[role] || 'User of the Tourvana platform';
  }
};

// Form validation helpers
export const validationHelpers = {
  // Email validation
  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Password validation
  validatePassword: (password) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[@$!%*?&]/.test(password);

    return {
      isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
      errors: {
        minLength: password.length < minLength ? `Password must be at least ${minLength} characters` : null,
        hasUpperCase: !hasUpperCase ? 'Password must contain at least one uppercase letter' : null,
        hasLowerCase: !hasLowerCase ? 'Password must contain at least one lowercase letter' : null,
        hasNumbers: !hasNumbers ? 'Password must contain at least one number' : null,
        hasSpecialChar: !hasSpecialChar ? 'Password must contain at least one special character (@$!%*?&)' : null
      }
    };
  },

  // Phone number validation
  validatePhone: (phone) => {
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    return phoneRegex.test(phone);
  },

  // Name validation
  validateName: (name) => {
    return name && name.trim().length >= 2 && name.trim().length <= 100;
  }
};

export default authAPI;