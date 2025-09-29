import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085';

const searchService = {
  // Search food providers
  searchFoodProviders: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/search/food`, {
        params,
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error searching food providers:', error);
      throw error;
    }
  },

  // Search events
  searchEvents: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/search/events`, {
        params,
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error searching events:', error);
      throw error;
    }
  },

  // Search hotels
  searchHotels: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/search/hotels`, {
        params,
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error searching hotels:', error);
      throw error;
    }
  },

  // Search tour guides
  searchTourGuides: async (params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/search/tour-guides`, {
        params,
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error searching tour guides:', error);
      throw error;
    }
  },

  // Get search filters
  getSearchFilters: async (type) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/search/filters/${type}`, {
        withCredentials: true
      });
      return response.data;
    } catch (error) {
      console.error('Error getting search filters:', error);
      throw error;
    }
  }
};

export default searchService;