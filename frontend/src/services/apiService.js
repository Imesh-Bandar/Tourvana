const API_BASE_URL = 'http://localhost:8085/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth headers with token
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  // Get headers for file upload
  getFileUploadHeaders() {
    const token = localStorage.getItem('token');
    return {
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // File upload method
  async uploadFile(endpoint, formData) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    const config = {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('File upload failed:', error);
      throw error;
    }
  }

  // Authentication endpoints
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

  async updateUserStatus(userId, status, comments = '') {
    return this.request(`/users/approve/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ status, comments })
    });
  }

  async getUsersByRole(role) {
    const allUsers = await this.getAllUsers();
    if (allUsers.success) {
      return {
        success: true,
        data: allUsers.data.filter(user => user.primary_role === role)
      };
    }
    return allUsers;
  }

  async getUsersByStatus(status) {
    const allUsers = await this.getAllUsers();
    if (allUsers.success) {
      return {
        success: true,
        data: allUsers.data.filter(user => user.verification_status === status)
      };
    }
    return allUsers;
  }

  async getUserStats() {
    try {
      const allUsers = await this.getAllUsers();
      if (allUsers.success) {
        const users = allUsers.data;
        const stats = {
          totalUsers: users.length,
          pendingUsers: users.filter(u => u.verification_status === 'pending').length,
          approvedUsers: users.filter(u => u.verification_status === 'approved').length,
          rejectedUsers: users.filter(u => u.verification_status === 'rejected').length,
          roleStats: {
            tourist: users.filter(u => u.primary_role === 'tourist').length,
            food_provider: users.filter(u => u.primary_role === 'food_provider').length,
            hotel_manager: users.filter(u => u.primary_role === 'hotel_manager').length,
            event_manager: users.filter(u => u.primary_role === 'event_manager').length,
            tour_guide: users.filter(u => u.primary_role === 'tour_guide').length,
            admin: users.filter(u => u.primary_role === 'admin').length
          }
        };
        return { success: true, data: stats };
      }
      return allUsers;
    } catch (error) {
      throw error;
    }
  }

  // File upload for verification documents
  async uploadVerificationDocument(userId, file) {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('userId', userId);
    
    return this.uploadFile('/auth/upload-verification', formData);
  }
}

export const apiService = new ApiService();