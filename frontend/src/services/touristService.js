/**
 * Tourist service for searching providers and making bookings
 * Handles all tourist-related API calls
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

class TouristService {
  /**
   * Get authorization headers
   */
  getAuthHeaders() {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  /**
   * Search all providers
   * @param {Object} params - Search parameters
   * @returns {Promise<Object>} API response
   */
  async searchProviders(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/tourist/search/providers?${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to search providers');
      }

      return data;
    } catch (error) {
      console.error('Search providers error:', error);
      throw error;
    }
  }

  /**
   * Filter hotels
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} API response
   */
  async filterHotels(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/tourist/filter/hotels?${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to filter hotels');
      }

      return data;
    } catch (error) {
      console.error('Filter hotels error:', error);
      throw error;
    }
  }

  /**
   * Filter food providers
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} API response
   */
  async filterFoodProviders(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/tourist/filter/food-providers?${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to filter food providers');
      }

      return data;
    } catch (error) {
      console.error('Filter food providers error:', error);
      throw error;
    }
  }

  /**
   * Filter events
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} API response
   */
  async filterEvents(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/tourist/filter/events?${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to filter events');
      }

      return data;
    } catch (error) {
      console.error('Filter events error:', error);
      throw error;
    }
  }

  /**
   * Filter tour guides
   * @param {Object} params - Filter parameters
   * @returns {Promise<Object>} API response
   */
  async filterTourGuides(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/tourist/filter/tour-guides?${queryString}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to filter tour guides');
      }

      return data;
    } catch (error) {
      console.error('Filter tour guides error:', error);
      throw error;
    }
  }

  /**
   * Book a hotel room
   * @param {Object} bookingData - Booking details
   * @returns {Promise<Object>} API response
   */
  async bookHotelRoom(bookingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/tourist/book/hotel`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to book hotel room');
      }

      return data;
    } catch (error) {
      console.error('Book hotel room error:', error);
      throw error;
    }
  }

  /**
   * Book a tour guide
   * @param {Object} bookingData - Booking details
   * @returns {Promise<Object>} API response
   */
  async bookTourGuide(bookingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/tourist/book/tour`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to book tour guide');
      }

      return data;
    } catch (error) {
      console.error('Book tour guide error:', error);
      throw error;
    }
  }

  /**
   * Order food
   * @param {Object} orderData - Order details
   * @returns {Promise<Object>} API response
   */
  async orderFood(orderData) {
    try {
      const response = await fetch(`${API_BASE_URL}/tourist/order/food`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(orderData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to place food order');
      }

      return data;
    } catch (error) {
      console.error('Order food error:', error);
      throw error;
    }
  }

  /**
   * Book an event
   * @param {Object} bookingData - Booking details
   * @returns {Promise<Object>} API response
   */
  async bookEvent(bookingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/tourist/book/event`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to book event');
      }

      return data;
    } catch (error) {
      console.error('Book event error:', error);
      throw error;
    }
  }

  /**
   * Get user bookings
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} API response
   */
  async getUserBookings(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/tourist/bookings?${queryString}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch bookings');
      }

      return data;
    } catch (error) {
      console.error('Get user bookings error:', error);
      throw error;
    }
  }
}

export default new TouristService();