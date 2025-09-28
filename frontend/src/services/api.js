
const API_BASE_URL = 'http://localhost:5000/api/v1';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add authorization header if token exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async forgotPassword(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token, passwordData) {
    return this.request(`/auth/reset-password/${token}`, {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  // Filter endpoints
  async filterTourGuides(params) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/tour-guides/filter?${queryString}`);
  }

  async filterFoodProviders(params) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/food-providers/filter?${queryString}`);
  }

  async filterEvents(params) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/events/filter?${queryString}`);
  }

  async filterHotels(params) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/hotels/filter?${queryString}`);
  }

  // Booking endpoints
  async bookTourGuide(bookingData) {
    return this.request('/bookings/tour-guide', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async bookFoodPackage(bookingData) {
    return this.request('/bookings/food-package', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async bookEvent(bookingData) {
    return this.request('/bookings/event', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async bookHotelRoom(bookingData) {
    return this.request('/bookings/hotel-room', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }
}

export default new ApiService();
import axios from 'axios';

// Create axios instance with base URL from environment variable.
// The Vite prefix `VITE_` is required for env variables to be exposed to client.
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL,
  withCredentials: true, // send cookies if backend uses them
});

// Attach token to Authorization header if it exists in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
