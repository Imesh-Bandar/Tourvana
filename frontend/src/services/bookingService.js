import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085';

const bookingService = {
  // Create a new booking
  createBooking: async (bookingData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/v1/bookings`, bookingData, {
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  },

  // Get tourist bookings
  getTouristBookings: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/bookings/tourist`, {
        params,
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching tourist bookings:', error);
      throw error;
    }
  },

  // Get provider bookings
  getProviderBookings: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/bookings/provider`, {
        params,
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching provider bookings:', error);
      throw error;
    }
  },

  // Get booking details
  getBookingDetails: async (bookingId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/bookings/${bookingId}`, {
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching booking details:', error);
      throw error;
    }
  },

  // Update booking status
  updateBookingStatus: async (bookingId, status, notes = '') => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/bookings/${bookingId}/status`, {
        status,
        notes
      }, {
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  },

  // Cancel booking
  cancelBooking: async (bookingId, cancellationReason = '') => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/bookings/${bookingId}/cancel`, {
        cancellation_reason: cancellationReason
      }, {
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error cancelling booking:', error);
      throw error;
    }
  }
};

export default bookingService;