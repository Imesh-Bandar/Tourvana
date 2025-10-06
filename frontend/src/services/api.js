const API_BASE_URL = 'http://localhost:8085/api/v1';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Food Provider APIs
  async getFoodProviders() {
    return this.request('/public/food/providers');
  }

  async getFoodProviderDetails(providerId) {
    return this.request(`/public/food/providers/${providerId}`);
  }

  async getFoodPackages() {
    return this.request('/public/food/packages');
  }

  async getFoodProviderPackages(providerId) {
    return this.request(`/public/food/providers/${providerId}/packages`);
  }

  async getFoodProviderMenu(providerId) {
    return this.request(`/food-provider/menu/all?is_available=true&provider_id=${providerId}`);
  }

  async getFoodProviderMenuItems(providerId) {
    return this.request(`/public/food/providers/${providerId}/menu`);
  }

  // Booking APIs
  async createBooking(bookingData) {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  async getUserBookings(userId) {
    return this.request(`/bookings/user/${userId}`);
  }

  // Search APIs
  async searchFoodProviders(query) {
    return this.request(`/public/food/search?q=${encodeURIComponent(query)}`);
  }

  async searchFoodPackages(query) {
    return this.request(`/public/food/packages/search?q=${encodeURIComponent(query)}`);
  }
}

export default new ApiService();