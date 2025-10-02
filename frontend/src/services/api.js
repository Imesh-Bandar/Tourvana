import axios from 'axios';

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
    const fetchOptions = {
      ...options,
      headers: options.rawBody ?
        { 'Authorization': options.auth ? `Bearer ${getAuthToken()}` : undefined, ...options.headers } :
        { ...buildHeaders(options.auth), ...options.headers },
    };

    // If using raw body (FormData), don't stringify it
    if (options.body && !options.rawBody) {
      fetchOptions.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOptions);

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
  // Get all menu items (public access)
  getAllMenuItems: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/menu/all?${queryString}`, {
      method: 'GET',
      // Remove auth: true to make this public
    });
  },

  // Get all food packages (public access)
  getAllPackages: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/food-provider/packages/all?${queryString}`, {
      method: 'GET',
      // Remove auth: true to make this public
    });
  },

  // Get menu items by provider (public access)
  getMenuItemsByProvider: async (providerId, params = {}) => {
    const queryString = new URLSearchParams({ provider_id: providerId, ...params }).toString();
    return apiCall(`/food-provider/menu/all?${queryString}`, {
      method: 'GET',
      // Remove auth: true to make this public
    });
  },

  // Get packages by provider (public access)
  getPackagesByProvider: async (providerId, params = {}) => {
    const queryString = new URLSearchParams({ provider_id: providerId, ...params }).toString();
    return apiCall(`/food-provider/packages/all?${queryString}`, {
      method: 'GET',
      // Remove auth: true to make this public
    });
  },

  // Provider-only operations (require auth)
  createMenuItem: async (itemData) => {
    return apiCall('/food-provider/menu/create', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  updateMenuItem: async (itemId, itemData) => {
    return apiCall(`/food-provider/menu/update/${itemId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(itemData),
    });
  },

  deleteMenuItem: async (itemId) => {
    return apiCall(`/food-provider/menu/delete/${itemId}`, {
      method: 'DELETE',
      auth: true,
    });
  },

  searchByCategory: async (category) => {
    return apiCall(`/food-provider/menu/category/search/?category=${category}`, {
      method: 'GET',
      auth: true,
    });
  },

  updateOrderStatus: async (orderId, statusData) => {
    return apiCall(`/food-provider/orders/update/${orderId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(statusData),
    });
  },

  // Get package by ID (public access)
  getPackageByIdPublic: async (packageId) => {
    return apiCall(`/food-provider/packages/public/${packageId}`, {
      method: 'GET',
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
  createFoodBooking: async (bookingData) => {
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ==== Hotel Rooms (Manager) ====
export const hotelRoomsAPI = {
  // List all rooms for the current provider/hotel
  getAll: async (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/rooms/all`, {
      method: 'GET',
      auth: true,
    });
  },

  // NEW: call your backend search
  // backend route (adjust if your server uses a different host/port):
  //   GET http://localhost:8085/api/v1/rooms/search?room_type=...&location=...&min_price=...&max_price=...&amenities=Wi-Fi,Spa
  searchRooms: (params = {}) =>
    axios.get(`${API_BASE_URL}/rooms/search`, {
      params,
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    }).then(r => r.data)
      .catch(err => ({ success: false, error: err })),


  // Create a room
  create: async (roomData) => {
    return apiCall('/rooms/', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(roomData),
    });
  },

  // (Optional) update/delete
  update: async (roomId, roomData) => {
    return apiCall(`/rooms/${roomId}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(roomData),
    });
  },
  remove: async (roomId) => {
    return apiCall(`/rooms/${roomId}`, {
      method: 'DELETE',
      auth: true,
    });
  },
};

// ===== PACKAGES API (NEW) =====
export const hotelPackagesAPI = {
  getAll: (params = {}) =>
    axios.get(`${API_BASE_URL}/packages`, {
      params,
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    })
      .then(res => res.data)
      .catch(err => ({ success: false, error: err })),

  async create(payload) {
    const { data } = await axios.post(
      `${API_BASE_URL}/packages`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`
        }
      }
    );
    return data;
  },
  async update(id, payload) {
    const { data } = await axios.put(
      `${API_BASE_URL}/packages/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`
        }
      }
    );
    return data;
  },
  async remove(id) {
    const { data } = await axios.delete(
      `${API_BASE_URL}/packages/${id}`,
      {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`
        }
      }
    );
    return data;
  },
};



// // ==== Hotel Packages (Manager) ====
// export const hotelPackagesAPI = {
//   getAll: async (params = {}) => {
//     const qs = new URLSearchParams(params).toString();
//     return apiCall(`/hotels/packages${qs ? `?${qs}` : ''}`, {
//       method: 'GET',
//       auth: true,
//     });
//   },
//   create: async (pkgData) => {
//     return apiCall('/hotels/packages', {
//       method: 'POST',
//       auth: true,
//       body: JSON.stringify(pkgData),
//     });
//   },
//   update: async (packageId, pkgData) => {
//     return apiCall(`/hotels/packages/${packageId}`, {
//       method: 'PUT',
//       auth: true,
//       body: JSON.stringify(pkgData),
//     });
//   },
//   remove: async (packageId) => {
//     return apiCall(`/hotels/packages/${packageId}`, {
//       method: 'DELETE',
//       auth: true,
//     });
//   },
// };

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// -------- Hotel Bookings (hotelBookingController) --------
export const hotelBookingAPI = {
  // Manager list: GET /api/v1/bookings/manager?status=...
  getManagerBookings: (params = {}) =>
    axios.get(`${API_BASE_URL}/bookings/manager`, {
      params,
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    }).then((r) => r.data)
      .catch(err => ({ success: false, error: err })),

  // Details: GET /api/v1/bookings/:id
  getBookingDetails: (id) =>
    axios.get(`${API_BASE_URL}/bookings/${id}`, {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    }).then((r) => r.data)
      .catch(err => ({ success: false, error: err })),

  // Status: PUT /api/v1/bookings/:id/status
  updateStatus: (id, body) =>
    axios.put(`${API_BASE_URL}/bookings/${id}/status`, body, {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    }).then((r) => r.data)
      .catch(err => ({ success: false, error: err })),

  // Check-in/out
  checkIn: (id) =>
    axios.post(`${API_BASE_URL}/bookings/${id}/checkin`, {}, {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    }).then((r) => r.data)
      .catch(err => ({ success: false, error: err })),

  checkOut: (id, body = {}) =>
    axios.post(`${API_BASE_URL}/bookings/${id}/checkout`, body, {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`
      }
    }).then((r) => r.data)
      .catch(err => ({ success: false, error: err })),
};

// -------- Room Bookings (room_bookingController) --------
// These are used for generic UPDATE + DELETE actions.
export const roomBookingsAPI = {
  // PATCH /api/v1/rooms/bookings/:id
  update: (id, body) => api.patch(`/rooms/bookings/${id}`, body).then((r) => r.data),

  // DELETE /api/v1/rooms/bookings/:id
  remove: (id) => api.delete(`/rooms/bookings/${id}`).then((r) => r.data),
};



// // Hotel Booking APIs
// export const hotelBookingAPI = {
//   // Create hotel booking
//   createBooking: async (bookingData) => {
//     return apiCall('/hotels/bookings', {
//       method: 'POST',
//       auth: true,
//       body: JSON.stringify(bookingData),
//     });
//   },

//   // Get tourist hotel bookings
//   getTouristBookings: async (params = {}) => {
//     const queryString = new URLSearchParams(params).toString();
//     return apiCall(`/hotels/bookings/tourist?${queryString}`, {
//       method: 'GET',
//       auth: true,
//     });
//   },

//   // Get manager hotel bookings
//   getManagerBookings: async (params = {}) => {
//     const queryString = new URLSearchParams(params).toString();
//     return apiCall(`/hotels/bookings/manager?${queryString}`, {
//       method: 'GET',
//       auth: true,
//     });
//   },

//   // Get booking details
//   getBookingDetails: async (bookingId) => {
//     return apiCall(`/hotels/bookings/${bookingId}`, {
//       method: 'GET',
//       auth: true,
//     });
//   },

//   // Update booking status (Manager)
//   updateStatus: async (bookingId, data) => {
//     return apiCall(`/hotels/bookings/${bookingId}/status`, {
//       method: 'PUT',
//       auth: true,
//       body: JSON.stringify(data),
//     });
//   },

//   // Check-in
//   checkIn: async (bookingId) => {
//     return apiCall(`/hotels/bookings/${bookingId}/checkin`, {
//       method: 'POST',
//       auth: true,
//     });
//   },

//   // Check-out
//   checkOut: async (bookingId, data = {}) => {
//     return apiCall(`/hotels/bookings/${bookingId}/checkout`, {
//       method: 'POST',
//       auth: true,
//       body: JSON.stringify(data),
//     });
//   },

//   // Cancel booking
//   cancelBooking: async (bookingId, data = {}) => {
//     return apiCall(`/hotels/bookings/${bookingId}/cancel`, {
//       method: 'PUT',
//       auth: true,
//       body: JSON.stringify(data),
//     });
//   },

//   // Add review
//   addReview: async (bookingId, reviewData) => {
//     return apiCall(`/hotels/bookings/${bookingId}/review`, {
//       method: 'POST',
//       auth: true,
//       body: JSON.stringify(reviewData),
//     });
//   },
// };
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Tour Guide Booking APIs
export const tourGuideBookingAPI = {
  createBooking: async (bookingData) => {
    return await apiCall('/tours/bookings', {
      method: 'POST',
      headers: buildHeaders(true),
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
    return await apiCall(`/tours/bookings/guide?${queryString}`, {
      method: 'GET',
      headers: buildHeaders(true)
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
  auth: authAPI,
  profile: profileAPI,
  admin: adminAPI,
  foodProvider: foodProviderAPI,
  foodPackage: foodPackageAPI,
  search: searchAPI,
  booking: bookingAPI,
  foodBooking: foodBookingAPI,
  eventBooking: eventBookingAPI,
  ////////////////////////////////////////////////////////////////////////
  hotelBooking: hotelBookingAPI,
  hotelRooms: hotelRoomsAPI,
  hotelPackages: hotelPackagesAPI,
  ///////////////////////////////////////////////////////////////////////
  tourGuideBooking: tourGuideBookingAPI,
  providerBooking: providerBookingAPI,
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
};

export default api;