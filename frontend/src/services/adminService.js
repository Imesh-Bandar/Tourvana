/**
 * Admin service for API communication
 * Handles all admin-related API calls
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

class AdminService {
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
   * Get all users with filtering
   * @param {Object} params - Query parameters
   * @returns {Promise<Object>} API response
   */
  async getAllUsers(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/admin/users/all?${queryString}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch users');
      }

      return data;
    } catch (error) {
      console.error('Get all users error:', error);
      throw error;
    }
  }

  /**
   * Get user role count statistics
   * @returns {Promise<Object>} API response
   */
  async getUserRoleCount() {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/role-count`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch user statistics');
      }

      return data;
    } catch (error) {
      console.error('Get user role count error:', error);
      throw error;
    }
  }

  /**
   * Get pending verifications
   * @param {String} providerType - Type of provider or 'all'
   * @param {Boolean} full - Whether to return full details
   * @returns {Promise<Object>} API response
   */
  async getPendingVerifications(providerType = 'all', full = false) {
    try {
      const url = providerType === 'all' 
        ? `${API_BASE_URL}/admin/users/pending-verification?full=${full}`
        : `${API_BASE_URL}/admin/users/pending-verification/${providerType}?full=${full}`;
        
      const response = await fetch(url, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch pending verifications');
      }

      return data;
    } catch (error) {
      console.error('Get pending verifications error:', error);
      throw error;
    }
  }

  /**
   * Verify service providers
   * @param {String} providerType - Type of provider
   * @param {Array} userIds - Array of user IDs to verify
   * @param {String} action - 'verify' or 'reject'
   * @returns {Promise<Object>} API response
   */
  async verifyServiceProviders(providerType, userIds, action = 'verify') {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/verify/${providerType}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          user_ids: userIds,
          action
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to verify providers');
      }

      return data;
    } catch (error) {
      console.error('Verify service providers error:', error);
      throw error;
    }
  }

  /**
   * Approve or reject a provider
   * @param {String} providerId - Provider ID
   * @param {String} action - 'approve' or 'reject'
   * @param {String} comments - Comments or rejection reason
   * @returns {Promise<Object>} API response
   */
  async updateProviderStatus(providerId, action, comments = '') {
    try {
      const body = {
        action,
        comments: action === 'approve' ? comments : undefined,
        rejection_reason: action === 'reject' ? comments : undefined
      };

      const response = await fetch(`${API_BASE_URL}/admin/users/approve/${providerId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${action} provider`);
      }

      return data;
    } catch (error) {
      console.error('Update provider status error:', error);
      throw error;
    }
  }

  /**
   * Get user details by ID
   * @param {String} userId - User ID
   * @returns {Promise<Object>} API response
   */
  async getUserDetails(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users/details/${userId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch user details');
      }

      return data;
    } catch (error) {
      console.error('Get user details error:', error);
      throw error;
    }
  }

  /**
   * Bulk update providers
   * @param {Array} providerIds - Array of provider IDs
   * @param {String} action - 'approve' or 'reject'
   * @param {String} comments - Comments or rejection reason
   * @returns {Promise<Object>} API response
   */
  async bulkUpdateProviders(providerIds, action, comments = '') {
    try {
      const promises = providerIds.map(id => 
        this.updateProviderStatus(id, action, comments)
      );
      
      const results = await Promise.allSettled(promises);
      
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      
      return {
        success: true,
        message: `Successfully ${action}ed ${successful} providers${failed > 0 ? `, ${failed} failed` : ''}`,
        successful,
        failed
      };
    } catch (error) {
      console.error('Bulk update providers error:', error);
      throw error;
    }

    /**
     * Get detailed user information
     * @param {string} userId - User ID
     * @returns {Promise<Object>} API response
     */
    async getUserDetails(userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/details/${userId}`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch user details');
            }

            return data;
        } catch (error) {
            console.error('Get user details error:', error);
            throw error;
        }
    }

    /**
     * Update user status (activate/deactivate)
     * @param {string} userId - User ID
     * @param {boolean} is_active - Active status
     * @param {string} reason - Optional reason
     * @returns {Promise<Object>} API response
     */
    async updateUserStatus(userId, is_active, reason = '') {
        try {
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/status/${userId}`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ is_active, reason })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update user status');
            }

            return data;
        } catch (error) {
            console.error('Update user status error:', error);
            throw error;
        }
    }

    /**
     * Get verification statistics
     * @returns {Promise<Object>} API response
     */
    async getVerificationStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/verification-stats`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch verification stats');
            }

            return data;
        } catch (error) {
            console.error('Get verification stats error:', error);
            throw error;
        }
    }
}

export default new AdminService();