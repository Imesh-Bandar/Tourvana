// API Base URL Configuration
// Uses environment variable from .env file, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';

// Log the API URL being used (only in development)
if (import.meta.env.MODE === 'development') {
  console.log('🔗 API Base URL:', API_BASE_URL);
}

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
    const queryString = new URLSearchParams({...params, format: 'csv'}).toString();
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
    const queryString = new URLSearchParams({...params, format: 'csv'}).toString();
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
    const queryString = new URLSearchParams({...params, format: 'csv'}).toString();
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

  // Get all meal packages
  getAllMealPackages: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/packages/all?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get all meal packages
  getAllOrders: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/orders/all?${queryString}`, {
      method: 'GET',
      auth: true,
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
    return apiCall('/food/bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist food bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food/bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get provider food bookings
  getProviderBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food/bookings/provider?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/food/bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Provider)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/food/bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/food/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/food/bookings/${bookingId}/review`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(reviewData),
    });
  },

  // Create food package booking
  createPackageBooking: async (bookingData) => {
    return apiCall('/food/bookings/package', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },
};

// Food Package APIs
export const foodPackageAPI = {
  // Get all public food packages
  getAllPackages: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/public/food/packages?${queryString}`, {
      method: 'GET',
    });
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

// Event Booking APIs
export const eventBookingAPI = {
  // Create event booking
  createBooking: async (bookingData) => {
    return apiCall('/events/bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist event bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/events/bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get manager event bookings
  getManagerBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/events/bookings/manager?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/events/bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Manager)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/events/bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/events/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Check-in to event
  checkIn: async (bookingId) => {
    return apiCall(`/events/bookings/${bookingId}/checkin`, {
      method: 'POST',
      auth: true,
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/events/bookings/${bookingId}/review`, {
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
    return apiCall('/hotels/bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist hotel bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/hotels/bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get manager hotel bookings
  getManagerBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/hotels/bookings/manager?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/hotels/bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Manager)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/hotels/bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Check-in
  checkIn: async (bookingId) => {
    return apiCall(`/hotels/bookings/${bookingId}/checkin`, {
      method: 'POST',
      auth: true,
    });
  },

  // Check-out
  checkOut: async (bookingId, data = {}) => {
    return apiCall(`/hotels/bookings/${bookingId}/checkout`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/hotels/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/hotels/bookings/${bookingId}/review`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(reviewData),
    });
  },
};

// Tour Guide Booking APIs
export const tourGuideBookingAPI = {
  // Create tour guide booking
  createBooking: async (bookingData) => {
    return apiCall('/tours/bookings', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bookingData),
    });
  },

  // Get tourist tour bookings
  getTouristBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/tours/bookings/tourist?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get guide tour bookings
  getGuideBookings: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/tours/bookings/guide?${queryString}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    return apiCall(`/tours/bookings/${bookingId}`, {
      method: 'GET',
      auth: true,
    });
  },

  // Update booking status (Guide)
  updateStatus: async (bookingId, data) => {
    return apiCall(`/tours/bookings/${bookingId}/status`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Start trip
  startTrip: async (bookingId) => {
    return apiCall(`/tours/bookings/${bookingId}/start`, {
      method: 'POST',
      auth: true,
    });
  },

  // Complete trip
  completeTrip: async (bookingId) => {
    return apiCall(`/tours/bookings/${bookingId}/complete`, {
      method: 'POST',
      auth: true,
    });
  },

  // Cancel booking
  cancelBooking: async (bookingId, data = {}) => {
    return apiCall(`/tours/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    });
  },

  // Add review
  addReview: async (bookingId, reviewData) => {
    return apiCall(`/tours/bookings/${bookingId}/review`, {
      method: 'POST',
      auth: true,
      body: JSON.stringify(reviewData),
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

// Generic HTTP methods for flexibility
const api = {
  get: async (endpoint, options = {}) => {
    const params = options.params || {};
    const queryString = Object.keys(params).length > 0 
      ? '?' + new URLSearchParams(params).toString() 
      : '';
    
    return apiCall(`${endpoint}${queryString}`, {
      method: 'GET',
      auth: options.auth !== false, // Default to true for authenticated requests
      ...options,
    });
  },

  post: async (endpoint, data = {}, options = {}) => {
    return apiCall(endpoint, {
      method: 'POST',
      auth: options.auth !== false,
      body: JSON.stringify(data),
      ...options,
    });
  },

  put: async (endpoint, data = {}, options = {}) => {
    return apiCall(endpoint, {
      method: 'PUT',
      auth: options.auth !== false,
      body: JSON.stringify(data),
      ...options,
    });
  },

  delete: async (endpoint, options = {}) => {
    return apiCall(endpoint, {
      method: 'DELETE',
      auth: options.auth !== false,
      ...options,
    });
  },

  patch: async (endpoint, data = {}, options = {}) => {
    return apiCall(endpoint, {
      method: 'PATCH',
      auth: options.auth !== false,
      body: JSON.stringify(data),
      ...options,
    });
  },

  // Include all API collections for convenience
  auth: authAPI,
  profile: profileAPI,
  admin: adminAPI,
  foodProvider: foodProviderAPI,
  foodPackage: foodPackageAPI,
  search: searchAPI,
  booking: bookingAPI,
  foodBooking: foodBookingAPI,
  eventBooking: eventBookingAPI,
  hotelBooking: hotelBookingAPI,
  tourGuideBooking: tourGuideBookingAPI,
  providerBooking: providerBookingAPI,
};

export default api;