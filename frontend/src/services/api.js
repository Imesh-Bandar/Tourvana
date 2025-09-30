// API Base URL Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

/**
 * API Service Layer for Tourvana
 * Handles all API requests with error handling and token management
 */

// Helper function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Helper function to build headers
const buildHeaders = (includeAuth = false) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Generic API call handler
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...buildHeaders(options.auth),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error?.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Authentication APIs
export const authAPI = {
  // Register new user
  register: async (userData) => {
    return apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // Login user
  login: async (credentials) => {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  // Logout user
  logout: async () => {
    return apiCall('/auth/logout', {
      method: 'POST',
      auth: true,
    });
  },

  // Get current user profile
  getCurrentUser: async () => {
    return apiCall('/auth/me', {
      method: 'GET',
      auth: true,
    });
  },

  // Get user by ID (Admin only)
  getUserById: async (userId) => {
    return apiCall(`/auth/user/${userId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update user profile
  updateProfile: async (profileData) => {
    // Check if profileData contains a file (FormData) or is regular JSON
    const isFormData = profileData instanceof FormData;
    
    const options = {
      method: 'PUT',
      auth: true,
    };

    if (isFormData) {
      // Don't set Content-Type header for FormData, browser will set it with boundary
      options.body = profileData;
      
      // Custom fetch for FormData
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/auth/edit/profile`, {
        method: 'PUT',
        headers: headers,
        body: profileData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }
      return data;
    } else {
      // Regular JSON request
      options.body = JSON.stringify(profileData);
      return apiCall('/auth/edit/profile', options);
    }
  },

  // Forgot password
  forgotPassword: async (email) => {
    return apiCall('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // Reset password
  resetPassword: async (token, passwords) => {
    return apiCall(`/auth/reset-password/${token}`, {
      method: 'POST',
      body: JSON.stringify(passwords),
    });
  },
};

// Admin APIs
export const adminAPI = {
  // Get all users with filters
  getAllUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/admin/users?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get user statistics
  getUserStatistics: async () => {
    return apiCall('/admin/users/statistics', {
      method: 'GET',
      auth: true,
    });
  },

  // Get pending verifications
  getPendingVerifications: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/admin/users/pending-verification?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Approve/Reject service provider
  verifyProvider: async (providerId, data) => {
    return apiCall(`/admin/users/verify/${providerId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Bulk approve providers
  bulkApproveProviders: async (data) => {
    return apiCall('/admin/users/approve-bulk', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Generate report
  generateReport: async (data) => {
    return apiCall('/admin/users/generate-report', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Food Provider APIs
export const foodProviderAPI = {
  // Get all menu items
  getAllMenuItems: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/menu/all?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Create food item
  createMenuItem: async (itemData) => {
    return apiCall('/food-provider/menu/create', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  // Update food item
  updateMenuItem: async (itemId, itemData) => {
    return apiCall(`/food-provider/menu/update/${itemId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  // Delete food item
  deleteMenuItem: async (itemId) => {
    return apiCall(`/food-provider/menu/delete/${itemId}`, {
      method: 'DELETE',
      auth: true,
    });
  },

  // Search by category
  searchByCategory: async (category) => {
    return apiCall(`/food-provider/menu/category/search/?category=${category}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update order status
  updateOrderStatus: async (orderId, statusData) => {
    return apiCall(`/food-provider/orders/update/${orderId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(statusData),
    });
  },
};

export default {
  authAPI,
  adminAPI,
  foodProviderAPI,
};