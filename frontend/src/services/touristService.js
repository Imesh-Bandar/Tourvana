/**
 * Tourist service for tourist-related API communication
 * Handles search, booking, and tourist dashboard functionality
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

class TouristService {
    /**
     * Get authorization headers
     * @returns {Object} Headers with authorization token
     */
    getAuthHeaders() {
        const token = localStorage.getItem('auth_token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    }

    /**
     * Search providers by type, location, and filters
     * @param {Object} filters - Search filters
     * @returns {Promise<Object>} API response
     */
    async searchProviders(filters = {}) {
        try {
            const queryString = new URLSearchParams(filters).toString();
            const response = await fetch(`${API_BASE_URL}/tourist/search?${queryString}`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
                credentials: 'include'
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
     * Get provider details by type and ID
     * @param {string} type - Provider type
     * @param {string} providerId - Provider ID
     * @returns {Promise<Object>} API response
     */
    async getProviderDetails(type, providerId) {
        try {
            const response = await fetch(`${API_BASE_URL}/tourist/provider/${type}/${providerId}`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch provider details');
            }

            return data;
        } catch (error) {
            console.error('Get provider details error:', error);
            throw error;
        }
    }

    /**
     * Create a food order
     * @param {Object} orderData - Order information
     * @returns {Promise<Object>} API response
     */
    async createFoodOrder(orderData) {
        try {
            const response = await fetch(`${API_BASE_URL}/tourist/book/food`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(orderData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create food order');
            }

            return data;
        } catch (error) {
            console.error('Create food order error:', error);
            throw error;
        }
    }

    /**
     * Create an event booking
     * @param {Object} bookingData - Booking information
     * @returns {Promise<Object>} API response
     */
    async createEventBooking(bookingData) {
        try {
            const response = await fetch(`${API_BASE_URL}/tourist/book/event`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(bookingData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create event booking');
            }

            return data;
        } catch (error) {
            console.error('Create event booking error:', error);
            throw error;
        }
    }

    /**
     * Create a hotel booking
     * @param {Object} bookingData - Booking information
     * @returns {Promise<Object>} API response
     */
    async createHotelBooking(bookingData) {
        try {
            const response = await fetch(`${API_BASE_URL}/tourist/book/hotel`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(bookingData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create hotel booking');
            }

            return data;
        } catch (error) {
            console.error('Create hotel booking error:', error);
            throw error;
        }
    }

    /**
     * Create a tour guide booking
     * @param {Object} bookingData - Booking information
     * @returns {Promise<Object>} API response
     */
    async createTourGuideBooking(bookingData) {
        try {
            const response = await fetch(`${API_BASE_URL}/tourist/book/tour`, {
                method: 'POST',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(bookingData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create tour guide booking');
            }

            return data;
        } catch (error) {
            console.error('Create tour guide booking error:', error);
            throw error;
        }
    }

    /**
     * Get user's bookings
     * @param {Object} filters - Filters for bookings
     * @returns {Promise<Object>} API response
     */
    async getUserBookings(filters = {}) {
        try {
            const queryString = new URLSearchParams(filters).toString();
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

    /**
     * Cancel a booking
     * @param {string} type - Booking type
     * @param {string} bookingId - Booking ID
     * @param {string} reason - Cancellation reason
     * @returns {Promise<Object>} API response
     */
    async cancelBooking(type, bookingId, reason = '') {
        try {
            const response = await fetch(`${API_BASE_URL}/tourist/bookings/${type}/${bookingId}/cancel`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ cancellation_reason: reason })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to cancel booking');
            }

            return data;
        } catch (error) {
            console.error('Cancel booking error:', error);
            throw error;
        }
    }
}

export default new TouristService();