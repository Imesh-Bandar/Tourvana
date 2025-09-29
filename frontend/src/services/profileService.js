/**
 * Profile service for user profile management
 * Handles profile updates including image uploads
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

class ProfileService {
  /**
   * Get authorization headers
   */
  getAuthHeaders() {
    const token = localStorage.getItem('auth_token');
    return {
      'Authorization': `Bearer ${token}`
    };
  }

  /**
   * Update user profile
   * @param {FormData} formData - Form data including text fields and optional profile picture
   * @returns {Promise<Object>} API response
   */
  async updateProfile(formData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: formData // FormData is sent without Content-Type header
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }

      // Update stored user data if update is successful
      if (data.success && data.data) {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = { ...currentUser, ...data.data };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      return data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  /**
   * Update role-specific information
   * @param {Object} roleData - Role-specific data to update
   * @param {Array} documents - Optional verification documents
   * @returns {Promise<Object>} API response
   */
  async updateRoleInfo(roleData, documents = []) {
    try {
      const formData = new FormData();
      
      // Add role data as JSON
      Object.keys(roleData).forEach(key => {
        if (Array.isArray(roleData[key])) {
          roleData[key].forEach(value => {
            formData.append(`${key}[]`, value);
          });
        } else {
          formData.append(key, roleData[key]);
        }
      });

      // Add documents if any
      documents.forEach(doc => {
        formData.append('documents', doc);
      });

      const response = await fetch(`${API_BASE_URL}/auth/profile/role-info`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update role information');
      }

      return data;
    } catch (error) {
      console.error('Update role info error:', error);
      throw error;
    }
  }

  /**
   * Delete profile picture
   * @returns {Promise<Object>} API response
   */
  async deleteProfilePicture() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile/picture`, {
        method: 'DELETE',
        headers: {
          ...this.getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete profile picture');
      }

      // Update stored user data
      if (data.success) {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        currentUser.profile_picture = '';
        localStorage.setItem('user', JSON.stringify(currentUser));
      }

      return data;
    } catch (error) {
      console.error('Delete profile picture error:', error);
      throw error;
    }
  }
}

export default new ProfileService();