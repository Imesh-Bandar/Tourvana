// API Base URL Configuration
// Uses environment variable from .env file, fallback to localhost for development
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';

// Log the API URL being used (only in development)
if (import.meta.env.MODE === 'development') {
  console.log('🔗 API Base URL:', API_BASE_URL);
}

/**
 * API Service Layer for Tourvana
 * Handles all API requests with error handling and token management
 */

import { getAuthToken, getCurrentUserId } from '../utils/authUtils.js';

// Helper function to get auth token from localStorage (now imported from utils)
// const getAuthToken = () => {
//   return localStorage.getItem('token');
// };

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
    const fetchOptions = {
      ...options,
      headers: options.rawBody ?
        { 'Authorization': options.auth ? `Bearer ${getAuthToken()}` : undefined, ...options.headers } :
        { ...buildHeaders(options.auth), ...options.headers },
    };

    // Log request for debugging
    console.log(`Making ${options.method} request to:`, `${API_BASE_URL}${endpoint}`);

    // If using raw body (FormData), don't stringify it
    if (options.body && !options.rawBody) {
      fetchOptions.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOptions);
    let data;

    try {
      data = await response.json();
    } catch (e) {
      data = { success: false, message: 'Invalid JSON response' };
    }

    if (!response.ok) {
      throw new Error(data.message || data.error || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};



//event manger api
export const eventManagerAPI = {
  ticketManagement: {
    // Get all tickets for the manager
    getMyTickets: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/event-manager/tickets?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Get tickets by event ID
    getTicketsByEvent: async (eventId) => {
      return apiCall(`/event-manager/tickets/event/${eventId}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Get single ticket by ID
    getTicketById: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}`, {
        method: 'GET',
        auth: true,
      });
    },

    // View ticket with comprehensive details and statistics
    viewTicket: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}/view`, {
        method: 'GET',
        auth: true,
      });
    },

    // Create new ticket
    createTicket: async (ticketData) => {
      return apiCall('/event-manager/tickets', {
        method: 'POST',
        auth: true,
        body: JSON.stringify(ticketData),
      });
    },

    // Update ticket
    updateTicket: async (ticketId, ticketData) => {
      return apiCall(`/event-manager/tickets/${ticketId}`, {
        method: 'PUT',
        auth: true,
        body: JSON.stringify(ticketData),
      });
    },

    // Delete ticket
    deleteTicket: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}`, {
        method: 'DELETE',
        auth: true,
      });
    },

    // Toggle ticket availability
    toggleTicketAvailability: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}/toggle-availability`, {
        method: 'PATCH',
        auth: true,
      });
    },

    // Get ticket statistics
    getTicketStatistics: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}/statistics`, {
        method: 'GET',
        auth: true,
      });
    },
  },
}


// Authentication APIs
export const authAPI = {
  // Register new user
  register: async (userData) => {
    return apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  // Register new user with file uploads
  registerWithFiles: async (formData) => {
    // For FormData, don't set Content-Type header, let browser set it
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }
    return data;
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

  // Update user profile (Legacy - kept for backward compatibility)
  updateProfileLegacy: async (profileData) => {
    return apiCall('/auth/edit/profile', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(profileData),
    });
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

// Profile APIs
export const profileAPI = {
  // Get current user profile
  getProfile: async () => {
    return apiCall('/profile', {
      method: 'GET',
      auth: true,
    });
  },

  // Get profile by ID (public access for provider details)
  getProfileById: async (userId) => {
    return apiCall(`/search/providers/${userId}`, {
      method: 'GET',
    });
  },

  // Update user profile with file uploads
  updateProfile: async (formData) => {
    // For FormData, don't set Content-Type header, let browser set it
    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'PUT',
      headers,
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Profile update failed');
    }
    return data;
  },

  // Update profile with JSON data (for simple updates without files)
  updateProfileData: async (profileData) => {
    return apiCall('/profile', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(profileData),
    });
  },

  // Upload profile picture only
  uploadProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profile_picture', file);

    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/profile/upload-picture`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Profile picture upload failed');
    }
    return data;
  },

  // Upload multiple images (for gallery, service images, etc.)
  uploadImages: async (files, type = 'gallery') => {
    const formData = new FormData();

    // Append files based on type
    if (Array.isArray(files)) {
      files.forEach(file => {
        formData.append(`${type}_images`, file);
      });
    } else {
      formData.append(`${type}_image`, files);
    }

    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const endpoint = Array.isArray(files)
      ? `/provider/${type}/upload-multiple`
      : `/provider/${type}/upload`;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Image upload failed');
    }
    return data;
  },
};

// Admin APIs
export const adminAPI = {
  // Get dashboard statistics
  getDashboardStats: async () => {
    return apiCall('/admin/dashboard/stats', {
      method: 'GET',
      auth: true,
    });
  },

  // Get all users with filters
  getAllUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/admin/users?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get user details by ID
  getUserDetails: async (userId) => {
    return apiCall(`/admin/users/${userId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update user status (activate/deactivate)
  updateUserStatus: async (userId, statusData) => {
    return apiCall(`/admin/users/${userId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(statusData),
    });
  },

  // Approve/Reject service provider
  updateProviderStatus: async (userId, statusData) => {
    return apiCall(`/admin/users/${userId}/provider-status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(statusData),
    });
  },

  // Generate user reports
  generateUserReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/admin/reports/users?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Download user report as CSV
  downloadUserReportCSV: async (params = {}) => {
    const queryString = new URLSearchParams({ ...params, format: 'csv' }).toString();
    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/admin/reports/users?${queryString}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error('Report download failed');
    }

    return response.blob();
  },

  // Generate booking reports
  generateBookingReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/admin/reports/bookings?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Download booking report as CSV
  downloadBookingReportCSV: async (params = {}) => {
    const queryString = new URLSearchParams({ ...params, format: 'csv' }).toString();
    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/admin/reports/bookings?${queryString}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error('Booking report download failed');
    }

    return response.blob();
  },

  // Generate provider reports
  generateProviderReport: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/admin/reports/providers?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Download provider report as CSV
  downloadProviderReportCSV: async (params = {}) => {
    const queryString = new URLSearchParams({ ...params, format: 'csv' }).toString();
    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/admin/reports/providers?${queryString}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      throw new Error('Provider report download failed');
    }

    return response.blob();
  },

  // Download user details as PDF
  downloadUserPDF: async (userId) => {
    const token = getAuthToken();
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/download-pdf`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'PDF download failed');
    }

    return response.blob();
  },
};

// Food Provider APIs
export const foodProviderAPI = {
  // Get all menu items
  getAllMenuItems: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/menu/my-items?${queryString}`, {
      method: 'GET',
      auth: true
    });
  },

  // Create menu item
  createMenuItem: async (itemData) => {
    return apiCall('/food-provider/menu/create', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  // Update menu item
  updateMenuItem: async (itemId, itemData) => {
    return apiCall(`/food-provider/menu/update/${itemId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  // Delete menu item
  deleteMenuItem: async (itemId) => {
    return apiCall(`/food-provider/menu/delete/${itemId}`, {
      method: 'DELETE',
      auth: true,
    });
  },

  // Get single menu item by ID
  getMenuItemById: async (itemId) => {
    return apiCall(`/food-provider/menu/${itemId}`, {
      method: 'GET',
      auth: true
    });
  },

  // View menu item
  viewMenuItemDetails: async (itemId) => {
    return apiCall(`/food-provider/menu/${itemId}`, {
      method: 'GET',
      auth: true
    });
  },

  // Toggle menu item availability
  toggleMenuItemAvailability: async (itemId) => {
    return apiCall(`/food-provider/menu/${itemId}/toggle-availability`, {
      method: 'PATCH',
      auth: true
    });
  },

  // Food Package APIs
  getAllPackages: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/packages?${queryString}`, {
      method: 'GET',
      auth: true
    });
  },

  getPackageById: async (packageId) => {
    return apiCall(`/food-provider/packages/${packageId}`, {
      method: 'GET',
      auth: true
    });
  },


  createPackage: async (packageData) => {
    return apiCall('/food-provider/packages/create', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(packageData)
    });
  },

  updatePackage: async (packageId, packageData) => {
    return apiCall(`/food-provider/packages/${packageId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(packageData)
    });
  },

  deletePackage: async (packageId) => {
    return apiCall(`/food-provider/packages/${packageId}`, {
      method: 'DELETE',
      auth: true
    });
  },

  // Provider orders
  getProviderOrders: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/orders/provider?${queryString}`, {
      method: 'GET',
      auth: true
    });
  },
};

// Search APIs
export const searchAPI = {
  // Search providers with filters
  searchProviders: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/search/providers?${queryString}`, {
      method: 'GET',
    });
  },

  // Get provider details by ID
  getProviderDetails: async (providerId) => {
    return apiCall(`/search/providers/${providerId}`, {
      method: 'GET',
    });
  },

  // Get providers by category
  getProvidersByCategory: async (category, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/search/category/${category}?${queryString}`, {
      method: 'GET',
    });
  },

  // Get search suggestions
  getSearchSuggestions: async (query, type = 'all') => {
    const params = new URLSearchParams({ query, type }).toString();
    return apiCall(`/search/suggestions?${params}`, {
      method: 'GET',
    });
  },

  // Get all services with provider details
  getAllServices: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/search/services?${queryString}`, {
      method: 'GET',
    });
  },

  // Get provider profile with all their services
  getProviderProfile: async (providerId) => {
    return apiCall(`/search/profile/${providerId}`, {
      method: 'GET',
    });
  },

  // Get provider items (food, rooms, events, tours)
  getProviderItems: async (providerId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/search/providers/${providerId}/items?${queryString}`, {
      method: 'GET',
    });
  },
};

// Booking APIs
export const bookingAPI = {
  // Create a new booking
  createBooking: async (bookingData) => {
    return apiCall('/bookings/create', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details by ID
  getBookingDetails: async (bookingId) => {
    return apiCall(`/bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Confirm booking (Provider)
  confirmBooking: async (bookingId, data) => {
    return apiCall(`/bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Provider)
  rejectBooking: async (bookingId, data) => {
    return apiCall(`/bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking (Tourist or Provider)
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Get provider statistics
  getProviderStats: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/bookings/provider/stats?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Legacy provider booking routes
  getProviderBookingsLegacy: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/provider/bookings?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  approveBooking: async (bookingId, data) => {
    return apiCall(`/provider/bookings/${bookingId}/approve`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  rejectBookingLegacy: async (bookingId, data) => {
    return apiCall(`/provider/bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  getBookingStatsLegacy: async () => {
    return apiCall('/provider/bookings/stats', {
      method: 'GET',
      auth: true,
    });
  },
};

// Food Booking APIs
export const foodBookingAPI = {
  // Create food booking
  createBooking: async (bookingData) => {
    return apiCall('/food-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Create food booking (alias for backward compatibility)
  createFoodBooking: async (bookingData) => {
    return apiCall('/food-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist food bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider food bookings
  getProviderBookings: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await apiCall(`/food-bookings/provider?${queryString}`, {
        method: 'GET',
        auth: true
      });
      return response;
    } catch (error) {
      console.error('Error fetching provider bookings:', error);
      throw error;
    }
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/food-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Provider)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/food-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel food order (alias for consistency)
  cancelFoodOrder: async (bookingId, data = {}) => {
    return apiCall(`/food/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/food-bookings/${bookingId}/review`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(reviewData),
    });
  },

  // Create food package booking
  createPackageBooking: async (bookingData) => {
    return apiCall('/food-bookings/package', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },
};

// Unified Booking API for all tourist bookings
export const unifiedBookingAPI = {
  // Get all bookings for a tourist across all services
  getAllTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/unified-bookings/tourist/all?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get tourist booking statistics
  getTouristStatistics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/unified-bookings/tourist/statistics?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get all bookings for a provider across their services
  getAllProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/unified-bookings/provider/all?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },
};

// Tour Guide Booking API
export const tourGuideBookingAPI = {
  // Create new tour guide booking
  createBooking: async (bookingData) => {
    return apiCall('/tour-guide-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/tour-guide-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider (tour guide) bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/tour-guide-bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/tour-guide-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Tour Guide)
  acceptBooking: async (bookingId, data = {}) => {
    return apiCall(`/tour-guide-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Tour Guide)
  confirmBooking: async (bookingId, data = {}) => {
    return apiCall(`/tour-guide-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Tour Guide)
  rejectBooking: async (bookingId, data = {}) => {
    return apiCall(`/tour-guide-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Update booking status (Tour Guide)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/tour-guide-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/tour-guide-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Food Menu Booking API
export const foodMenuBookingAPI = {
  // Create new food menu booking
  createBooking: async (bookingData) => {
    return apiCall('/food-menu-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-menu-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-menu-bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/food-menu-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Provider)
  acceptBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-menu-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Provider)
  confirmBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-menu-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Provider)
  rejectBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-menu-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Update booking status (Provider)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/food-menu-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-menu-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Food Package Booking API
export const foodPackageBookingAPI = {
  // Create new food package booking
  createBooking: async (bookingData) => {
    return apiCall('/food-package-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-package-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-package-bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/food-package-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Provider)
  acceptBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-package-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Provider)
  confirmBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-package-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Provider)
  rejectBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-package-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Update booking status (Provider)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/food-package-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-package-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Event Ticket Booking API
export const eventTicketBookingAPI = {
  // Create new event ticket booking
  createBooking: async (bookingData) => {
    return apiCall('/event-ticket-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/event-ticket-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider (event manager) bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/event-ticket-bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/event-ticket-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Event Manager)
  acceptBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Event Manager)
  confirmBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Event Manager)
  rejectBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Check-in for event (Event Manager)
  checkIn: async (bookingId) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/check-in`, {
      method: 'PUT',
      auth: true,
    });
  },

  // Update booking status (Event Manager)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Food Package APIs
export const foodPackageAPI = {
  // Get all public food packages
  getAllPackages: async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      return await apiCall(`/food-provider/packages/all?${queryString}`, {
        method: 'GET',
      });
    } catch (error) {
      console.error('Error fetching food packages:', error);
      return { success: false, data: [], message: error.message };
    }
  },

  // Get food package by ID
  getPackageById: async (packageId) => {
    return apiCall(`/public/food/packages/${packageId}`, {
      method: 'GET',
    });
  },

  // Get food packages by provider
  getPackagesByProvider: async (providerId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/public/food/packages/provider/${providerId}?${queryString}`, {
      method: 'GET',
    });
  },
};

// Food Menu Booking APIs (New)
export const foodMenuBookingAPI = {
  // Create food menu booking
  createBooking: async (bookingData) => {
    return apiCall('/food-menu-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist food menu bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-menu-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider food menu bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-menu-bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/food-menu-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Provider)
  acceptBooking: async (bookingId, data) => {
    return apiCall(`/food-menu-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Provider)
  confirmBooking: async (bookingId, data) => {
    return apiCall(`/food-menu-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Provider)
  rejectBooking: async (bookingId, data) => {
    return apiCall(`/food-menu-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Update status
  updateStatus: async (bookingId, data) => {
    return apiCall(`/food-menu-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-menu-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Food Package Booking APIs (New)
export const foodPackageBookingAPI = {
  // Create food package booking
  createBooking: async (bookingData) => {
    return apiCall('/food-package-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist food package bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-package-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider food package bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-package-bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/food-package-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Provider)
  acceptBooking: async (bookingId, data) => {
    return apiCall(`/food-package-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Provider)
  confirmBooking: async (bookingId, data) => {
    return apiCall(`/food-package-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Provider)
  rejectBooking: async (bookingId, data) => {
    return apiCall(`/food-package-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Update status
  updateStatus: async (bookingId, data) => {
    return apiCall(`/food-package-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/food-package-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Event Ticket Booking APIs (New)
export const eventTicketBookingAPI = {
  // Create event ticket booking
  createBooking: async (bookingData) => {
    return apiCall('/event-ticket-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist event ticket bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/event-ticket-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get event manager ticket bookings
  getEventManagerBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/event-ticket-bookings/event-manager?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/event-ticket-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Accept booking (Event Manager)
  acceptBooking: async (bookingId, data) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/accept`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Confirm booking (Event Manager)
  confirmBooking: async (bookingId, data) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking (Event Manager)
  rejectBooking: async (bookingId, data) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Check-in
  checkIn: async (bookingId, data = {}) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/checkin`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-ticket-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },
};

// Unified Booking APIs (All booking types)
export const unifiedBookingAPI = {
  // Get all tourist bookings (across all types)
  getAllTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/unified-bookings/tourist/all?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get tourist booking statistics
  getTouristStatistics: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/unified-bookings/tourist/statistics?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get all provider bookings (across all types)
  getAllProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/unified-bookings/provider/all?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },
};

// Event Booking APIs
export const eventBookingAPI = {
  // Create event booking
  createBooking: async (bookingData) => {
    return apiCall('/event-bookings/create', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist event bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/event-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get manager event bookings
  getManagerBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/event-bookings/manager?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/event-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Manager)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/event-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel event booking (alias for consistency)
  cancelEventBooking: async (bookingId, data = {}) => {
    return apiCall(`/event-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Check-in to event
  checkIn: async (bookingId) => {
    return apiCall(`/event-bookings/${bookingId}/check-in`, {
      method: 'POST',
      auth: true,
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/event-bookings/${bookingId}/review`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(reviewData),
    });
  },
};

// Hotel Booking APIs
export const hotelBookingAPI = {
  // Create hotel booking
  createBooking: async (bookingData) => {
    return apiCall('/hotel-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist hotel bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/hotel-bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get manager hotel bookings
  getManagerBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/hotel-bookings/manager?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/hotel-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Manager)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/hotel-bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Check-in
  checkIn: async (bookingId) => {
    return apiCall(`/hotel-bookings/${bookingId}/checkin`, {
      method: 'POST',
      auth: true,
    });
  },

  // Check-out
  checkOut: async (bookingId, data = {}) => {
    return apiCall(`/hotel-bookings/${bookingId}/checkout`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/hotel-bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel hotel booking (alias for consistency)
  cancelHotelBooking: async (bookingId, data = {}) => {
    return apiCall(`/hotels/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/hotel-bookings/${bookingId}/review`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(reviewData),
    });
  },
};

// Tour Guide Booking APIs
export const tourGuideBookingAPI = {
  createBooking: async (bookingData) => {
    // Changed to use the correct endpoint as defined in TourGuideBookingRoutes.js
    return await apiCall('/tours/bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData)
    });
  },
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiCall(`/tours/bookings/tourist?${queryString}`, {
      method: 'GET',
      headers: buildHeaders(true)
    });
  },
  getGuideBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/tours/bookings/guide${queryString ? '?' + queryString : ''}`;
    console.log('Calling API endpoint:', endpoint);

    return apiCall(endpoint, {
      method: 'GET',
      auth: true
    });
  },
  getBookingDetails: async (bookingId) => {
    return await apiCall(`/tours/bookings/${bookingId}`, {
      method: 'GET',
      headers: buildHeaders(true)
    });
  },
  updateBookingStatus: async (bookingId, statusData) => {
    return await apiCall(`/tours/bookings/${bookingId}/status`, {
      method: 'PUT',
      headers: buildHeaders(true),
      body: JSON.stringify(statusData)
    });
  },
  startTrip: async (bookingId) => {
    return await apiCall(`/tours/bookings/${bookingId}/start`, {
      method: 'PUT',
      headers: buildHeaders(true)
    });
  },
  completeTrip: async (bookingId) => {
    return await apiCall(`/tours/bookings/${bookingId}/complete`, {
      method: 'PUT',
      headers: buildHeaders(true)
    });
  },
  cancelBooking: async (bookingId, reason) => {
    return await apiCall(`/tours/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      headers: buildHeaders(true),
      body: JSON.stringify({ cancellation_reason: reason })
    });
  },
  addReview: async (bookingId, reviewData) => {
    return await apiCall(`/tours/bookings/${bookingId}/review`, {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify(reviewData)
    });
  }
};

export const tripPackageAPI = {
  // Get all packages for the guide
  getMyPackages: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiCall(`/trip-packages/guide/my-packages?${queryString}`, {
      method: 'GET',
      auth: true
    });
  },

  // Create new package
  createPackage: async (packageData) => {
    return apiCall('/tour-guide/packages', {
      method: 'POST',
      auth: true,
      body: packageData,
    });
  },

  // Update package
  updatePackage: async (packageId, packageData) => {
    return apiCall(`/tour-guide/packages/${packageId}`, {
      method: 'PUT',
      auth: true,
      body: packageData,
    });
  },

  // Delete package
  deletePackage: async (packageId) => {
    return apiCall(`/tour-guide/packages/${packageId}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};

// Provider Booking APIs (Generic system)
export const providerBookingAPI = {
  // Create provider booking
  createBooking: async (bookingData) => {
    return apiCall('/provider-bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/provider-bookings/tourist/my-bookings?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/provider-bookings/provider/my-bookings?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/provider-bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Approve booking
  approveBooking: async (bookingId, data) => {
    return apiCall(`/provider-bookings/${bookingId}/approve`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Reject booking
  rejectBooking: async (bookingId, data) => {
    return apiCall(`/provider-bookings/${bookingId}/reject`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId) => {
    return apiCall(`/provider-bookings/${bookingId}/cancel`, {
      method: 'DELETE',
      auth: true,
    });
  },

  // Get provider stats
  getProviderStats: async () => {
    return apiCall('/provider-bookings/provider/stats', {
      method: 'GET',
      auth: true,
    });
  },
};

// Cart APIs
export const cartAPI = {
  // Get user's cart
  getCart: async () => {
    return apiCall('/cart', {
      method: 'GET',
      auth: true,
    });
  },

  // Add item to cart
  addToCart: async (itemData) => {
    return apiCall('/cart/add', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  // Update cart item quantity
  updateCartItem: async (itemData) => {
    return apiCall('/cart/update', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  // Remove item from cart
  removeFromCart: async (itemId, itemType) => {
    return apiCall(`/cart/remove/${itemType}/${itemId}`, {
      method: 'DELETE',
      auth: true,
    });
  },

  // Clear entire cart
  clearCart: async () => {
    return apiCall('/cart/clear', {
      method: 'DELETE',
      auth: true,
    });
  },

  // Get cart item count
  getCartCount: async () => {
    return apiCall('/cart/count', {
      method: 'GET',
      auth: true,
    });
  },
};

// Provider Gallery APIs
export const galleryAPI = {
  // Get provider gallery images
  getGalleryImages: async () => {
    return apiCall('/provider/gallery', {
      method: 'GET',
      auth: true,
    });
  },

  // Upload single gallery image
  uploadGalleryImage: async (formData) => {
    return apiCall('/provider/gallery/upload', {
      method: 'POST',
      auth: true,
      headers: {
        'Content-Type': undefined // Let browser set the content type for FormData
      },
      body: formData,
      rawBody: true
    });
  },

  // Upload multiple gallery images
  uploadGalleryImages: async (formData) => {
    return apiCall('/provider/gallery/upload-multiple', {
      method: 'POST',
      auth: true,
      headers: {
        'Content-Type': undefined // Let browser set the content type for FormData
      },
      body: formData,
      rawBody: true
    });
  },

  // Delete gallery image
  deleteGalleryImage: async (imageId) => {
    return apiCall(`/provider/gallery/${imageId}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};

// Main API export object
const api = {
  // Generic HTTP methods
  get: async (endpoint, params = {}) => {
    const paramsObject = params && typeof params === 'object' && 'params' in params
      ? (params.params || {})
      : (params || {});
    const queryString = paramsObject && Object.keys(paramsObject).length > 0
      ? `?${new URLSearchParams(paramsObject).toString()}`
      : '';
    return apiCall(`${endpoint}${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  post: async (endpoint, data = {}) => {
    return apiCall(endpoint, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  put: async (endpoint, data = {}) => {
    return apiCall(endpoint, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  patch: async (endpoint, data = {}) => {
    return apiCall(endpoint, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  delete: async (endpoint) => {
    return apiCall(endpoint, {
      method: 'DELETE',
      auth: true,
    });
  },

  // Specific service APIs
  auth: authAPI,
  profile: profileAPI,
  admin: adminAPI,
  foodProvider: foodProviderAPI,
  foodPackage: foodPackageAPI,
  search: searchAPI,
  booking: bookingAPI,
  foodBooking: foodBookingAPI,
  foodMenuBooking: foodMenuBookingAPI,
  foodPackageBooking: foodPackageBookingAPI,
  eventBooking: eventBookingAPI,
  eventTicketBooking: eventTicketBookingAPI,
  hotelBooking: hotelBookingAPI,
  tourGuideBooking: tourGuideBookingAPI,
  providerBooking: providerBookingAPI,
  unifiedBooking: unifiedBookingAPI,
  cart: cartAPI,
  gallery: galleryAPI,

  // Provider Reports API
  providerReports: {
    // Get booking report
    getBookingReport: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/provider/reports/bookings?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Get income report
    getIncomeReport: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/provider/reports/income?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Download booking report as CSV
    downloadBookingReportCSV: (params = {}) => {
      const queryParams = new URLSearchParams({ ...params, format: 'csv' }).toString();
      const token = getAuthToken();
      // Return the URL for direct download
      return `${API_BASE_URL}/provider/reports/bookings?${queryParams}&token=${token}`;
    },

    // Download income report as CSV
    downloadIncomeReportCSV: (params = {}) => {
      const queryParams = new URLSearchParams({ ...params, format: 'csv' }).toString();
      const token = getAuthToken();
      // Return the URL for direct download
      return `${API_BASE_URL}/provider/reports/income?${queryParams}&token=${token}`;
    },
  },

  // Enhanced Reports API with PDF support
  reports: {
    // Tour Guide Reports
    getTourGuideReport: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/reports/tour-guide/bookings?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    downloadTourGuideReportPDF: async (params = {}) => {
      const queryParams = new URLSearchParams({ ...params, format: 'pdf' }).toString();
      const token = getAuthToken();

      // Use fetch with proper headers instead of window.open
      const response = await fetch(`${API_BASE_URL}/reports/tour-guide/bookings?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tour-guide-report-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        throw new Error('Failed to download report');
      }
    },

    // Event Manager Reports
    getEventManagerReport: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/event-manager/reports/bookings?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    downloadEventManagerReportPDF: async (params = {}) => {
      const queryParams = new URLSearchParams({ ...params, format: 'pdf' }).toString();
      const token = getAuthToken();

      const response = await fetch(`${API_BASE_URL}/event-manager/reports/income?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/pdf'
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `event-manager-report-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        // Extract server error info
        let errorText = 'Failed to download report';
        try {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const errJson = await response.json();
            errorText = errJson.message || JSON.stringify(errJson);
          } else {
            errorText = await response.text();
          }
        } catch (e) {
          // ignore parse error
        }
        throw new Error(errorText || `Request failed with status ${response.status}`);
      }
    },

    exportEventTicketOrders: async (eventId, format = 'pdf') => {
      const queryParams = new URLSearchParams({ format }).toString();
      const token = getAuthToken();

      if (format === 'pdf') {
        const response = await fetch(`${API_BASE_URL}/reports/event-manager/tickets/event/${eventId}/tickets?${queryParams}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `event-tickets-${eventId}-${Date.now()}.pdf`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
        } else {
          throw new Error('Failed to download tickets');
        }
      } else {
        return apiCall(`/reports/event-manager/event/${eventId}/tickets?${queryParams}`, {
          method: 'GET',
          auth: true,
        });
      }
    },

    // Food Provider Reports
    getFoodProviderReport: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/reports/food-provider/income?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    downloadFoodProviderReportPDF: async (params = {}) => {
      const queryParams = new URLSearchParams({ ...params, format: 'pdf' }).toString();
      const token = getAuthToken();

      const response = await fetch(`${API_BASE_URL}/food-provider/reports/income?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `food-provider-report-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        throw new Error('Failed to download report');
      }
    },

    // Hotel Manager Reports
    getHotelManagerReport: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/reports/hotel-manager/income?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    downloadHotelManagerReportPDF: async (params = {}) => {
      const queryParams = new URLSearchParams({ ...params, format: 'pdf' }).toString();
      const token = getAuthToken();

      // Use correct endpoint: /api/v1/hotel-manager/reports/income
      const url = `${API_BASE_URL.replace(/\/$/, '')}/hotel-manager/reports/income?${queryParams}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/pdf'
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const urlObj = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = urlObj;
        a.download = `hotel-manager-report-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(urlObj);
        document.body.removeChild(a);
      } else {
        // try to extract server error info
        let errorText = 'Failed to download report';
        try {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const errJson = await response.json();
            errorText = errJson.message || JSON.stringify(errJson);
          } else {
            errorText = await response.text();
          }
        } catch (e) {
          // ignore parse error
        }
        throw new Error(errorText || `Request failed with status ${response.status}`);
      }
    },
  },

  // Event Management API (for Event Managers)
  eventManagement: {
    // Get all events for the manager
    getMyEvents: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/events/my/events?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Create new event
    createEvent: async (eventData) => {
      return apiCall('/events', {
        method: 'POST',
        auth: true,
        body: eventData,
      });
    },

    // Update event
    updateEvent: async (eventId, eventData) => {
      return apiCall(`/events/${eventId}`, {
        method: 'PUT',
        auth: true,
        body: eventData,
      });
    },

    // Delete event
    deleteEvent: async (eventId) => {
      return apiCall(`/events/${eventId}`, {
        method: 'DELETE',
        auth: true,
      });
    },

    // Get event statistics
    getEventStatistics: async (eventId) => {
      return apiCall(`/events/${eventId}/statistics`, {
        method: 'GET',
        auth: true,
      });
    },

    // Get single event details
    getEventById: async (eventId) => {
      return apiCall(`/events/public/${eventId}`, {
        method: 'GET',
        auth: true,
      });
    },
  },

  // Ticket Management API (for Event Managers)
  ticketManagement: {
    // Get all tickets for the manager
    getMyTickets: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/event-manager/tickets?${queryParams}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Get tickets by event ID
    getTicketsByEvent: async (eventId) => {
      return apiCall(`/event-manager/tickets/event/${eventId}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Get single ticket by ID
    getTicketById: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}`, {
        method: 'GET',
        auth: true,
      });
    },

    // Create new ticket
    createTicket: async (ticketData) => {
      return apiCall('/event-manager/tickets', {
        method: 'POST',
        auth: true,
        body: JSON.stringify(ticketData),
      });
    },

    // Update ticket
    updateTicket: async (ticketId, ticketData) => {
      return apiCall(`/event-manager/tickets/${ticketId}`, {
        method: 'PUT',
        auth: true,
        body: JSON.stringify(ticketData),
      });
    },

    // Delete ticket
    deleteTicket: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}`, {
        method: 'DELETE',
        auth: true,
      });
    },

    // Toggle ticket availability
    toggleTicketAvailability: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}/toggle-availability`, {
        method: 'PATCH',
        auth: true,
      });
    },

    // Get ticket statistics
    getTicketStatistics: async (ticketId) => {
      return apiCall(`/event-manager/tickets/${ticketId}/statistics`, {
        method: 'GET',
        auth: true,
      });
    },
  },

  // Trip Package Management API (for Tour Guides)
  tripPackages: {
    // Get all packages for the guide
    getMyPackages: async (params = {}) => {
      const queryParams = new URLSearchParams(params).toString();
      return apiCall(`/trip-packages/guide/my-packages?${queryParams}`, {
        method: 'GET',
        auth: true
      });
    },

    // Create new package
    createPackage: async (packageData) => {
      return apiCall('/tour-guide/packages', {
        method: 'POST',
        auth: true,
        body: packageData,
      });
    },

    // Update package
    updatePackage: async (packageId, packageData) => {
      return apiCall(`/tour-guide/packages/${packageId}`, {
        method: 'PUT',
        auth: true,
        body: packageData,
      });
    },

    // Delete package
    deletePackage: async (packageId) => {
      return apiCall(`/tour-guide/packages/${packageId}`, {
        method: 'DELETE',
        auth: true,
      });
    },
  },

  // Room Management API (for Hotel Managers)
  roomManagement: {
    // Update to use the correct endpoint
    getMyRooms: () => api.get('/hotel-manager/rooms/id'),
    createRoom: (roomData) => {
      // Ensure manager_id is included in request
      const userData = JSON.parse(localStorage.getItem('user') || '{}');

      // Create room with manager_id from localStorage as fallback
      const payload = {
        ...roomData,
        manager_id: roomData.manager_id || userData.id || userData._id
      };

      return api.post('/hotel-manager/rooms', payload);
    },
    updateRoom: (roomId, roomData) => api.put(`/hotel-manager/rooms/${roomId}`, roomData),
    deleteRoom: (roomId) => api.delete(`/hotel-manager/rooms/${roomId}`),
    getRoomById: (roomId) => api.get(`/hotel-manager/rooms/${roomId}`),
    toggleAvailability: (roomId) => api.patch(`/hotel-manager/rooms/${roomId}/toggle-availability`)
  },

  // Hotel package management API methods
  packageManagement: {
    // Update to use correct endpoints
    getAllPackages: () => api.get('/packages/all'),
    getMyPackages: () => api.get('/packages'),
    createPackage: (packageData) => api.post('/packages', packageData),
    updatePackage: (packageId, packageData) => api.put(`/packages/${packageId}`, packageData),
    deletePackage: (packageId) => api.delete(`/packages/${packageId}`),
    getPackageById: (packageId) => api.get(`/packages/${packageId}`)
  },

  // Public API functions that don't require authentication
  publicFood: {
    getMenuItems: (params) => api.get('/public/food/menu-items', { params }),
    getMenuItemById: (id) => api.get(`/public/food/menu-items/${id}`),
    getMenuItemsByCategory: (category, params) => api.get(`/public/food/menu-items/category/${category}`, { params }),
    getMenuItemsByProvider: (providerId, params) => api.get(`/public/food/menu-items/provider/${providerId}`, { params }),
    searchMenuItems: (params) => api.get('/public/food/menu-items/search', { params }),

    getPackages: (params) => api.get('/public/food/packages', { params }),
    getPackageById: (id) => api.get(`/public/food/packages/${id}`),
    getPackagesByCategory: (category, params) => api.get(`/public/food/packages/category/${category}`, { params }),
    getPackagesByProvider: (providerId, params) => api.get(`/public/food/packages/provider/${providerId}`, { params })
  },

  // Public Hotels API (no auth required)
  publicHotels: {
    // Get list of hotels with basic info and sample rooms
    getHotels: async (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      const qs = queryString ? `?${queryString}` : '';
      // Use enhanced route that includes sample rooms
      return apiCall(`/public/hotels/hotels${qs}`, { method: 'GET' });
    },

    // Get single hotel details with its rooms summary
    getHotelById: async (hotelId) => {
      return apiCall(`/public/hotels/${hotelId}`, { method: 'GET' });
    },

    // Get rooms for a specific hotel
    getRoomsByHotel: async (hotelId, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      const qs = queryString ? `?${queryString}` : '';
      return apiCall(`/public/hotels/${hotelId}/rooms${qs}`, { method: 'GET' });
    }
  },
};

export default api;