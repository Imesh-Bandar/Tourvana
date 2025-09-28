// API service utilities for backend communication
const API_BASE_URL = 'http://localhost:3000/api/v1';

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
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Auth endpoints
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST'
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async forgotPassword(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }

  async resetPassword(token, password) {
    return this.request(`/auth/reset-password/${token}`, {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  }

  // Admin endpoints
  async getAllUsers() {
    return this.request('/users');
  }

  async getUserRoleCount() {
    return this.request('/users/role-count');
  }

  async getPendingVerifications(providerType = 'all', full = false) {
    const endpoint = providerType === 'all' 
      ? `/users/pending-verification?full=${full}`
      : `/users/pending-verification/${providerType}?full=${full}`;
    return this.request(endpoint);
  }

  async approveProvider(providerId, status = 'approved', comments = '') {
    return this.request(`/users/approve/${providerId}`, {
      method: 'PUT',
      body: JSON.stringify({ status, comments })
    });
  }

  async bulkApproveProviders(providerIds) {
    return this.request('/users/approve-bulk', {
      method: 'PUT',
      body: JSON.stringify({ providerIds })
    });
  }

  async verifyServiceProvider(providerType, userId, approved, reason = '') {
    return this.request(`/users/verify/${providerType}`, {
      method: 'PUT',
      body: JSON.stringify({ userId, approved, reason })
    });
  }
}

export default new ApiService();