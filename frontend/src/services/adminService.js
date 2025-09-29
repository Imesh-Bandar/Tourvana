/**
 * Admin service for admin-related API communication
 * Handles all admin dashboard and user management API calls
 */

const API_BASE_URL = 'http://localhost:8085/api';

class AdminService {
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
     * Get all users
     * @param {Object} params - Query parameters
     * @returns {Promise<Object>} API response
     */
    async getAllUsers(params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = `${API_BASE_URL}/v1/admin/users${queryString ? `?${queryString}` : ''}`;
            
            const response = await fetch(url, {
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
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/role-count`, {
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
     * @param {string} providerType - Provider type or 'all'
     * @param {boolean} full - Whether to include full data
     * @returns {Promise<Object>} API response
     */
    async getPendingVerifications(providerType = 'all', full = false) {
        try {
            const params = full ? '?full=true' : '';
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/pending-verification/${providerType}${params}`, {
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
     * Approve or reject a service provider
     * @param {string} providerId - Provider ID
     * @param {string} status - 'approved' or 'rejected'
     * @param {string} comments - Optional comments
     * @returns {Promise<Object>} API response
     */
    async updateProviderStatus(providerId, status, comments = '') {
        try {
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/approve/${providerId}`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ status, comments })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update provider status');
            }

            return data;
        } catch (error) {
            console.error('Update provider status error:', error);
            throw error;
        }
    }

    /**
     * Bulk approve providers
     * @param {Array} providerIds - Array of provider IDs
     * @param {string} status - 'approved' or 'rejected'
     * @param {string} comments - Optional comments
     * @returns {Promise<Object>} API response
     */
    async bulkUpdateProviders(providerIds, status, comments = '') {
        try {
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/approve-bulk`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ providerIds, status, comments })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to bulk update providers');
            }

            return data;
        } catch (error) {
            console.error('Bulk update providers error:', error);
            throw error;
        }
    }

    /**
     * Verify a service provider (alternative endpoint)
     * @param {string} providerType - Provider type
     * @param {string} userId - User ID
     * @param {boolean} approved - Whether to approve or reject
     * @param {string} reason - Optional reason for rejection
     * @returns {Promise<Object>} API response
     */
    async verifyServiceProvider(providerType, userId, approved, reason = '') {
        try {
            const response = await fetch(`${API_BASE_URL}/v1/admin/users/verify/${providerType}`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ userId, approved, reason })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to verify service provider');
            }

            return data;
        } catch (error) {
            console.error('Verify service provider error:', error);
            throw error;
        }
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