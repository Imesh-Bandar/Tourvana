/**
 * Profile service for profile-related API communication
 * Handles profile viewing, editing, and image uploads
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

class ProfileService {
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
     * Get authorization headers for form data
     * @returns {Object} Headers with authorization token (no content-type for form data)
     */
    getAuthHeadersFormData() {
        const token = localStorage.getItem('auth_token');
        return {
            'Authorization': `Bearer ${token}`
        };
    }

    /**
     * Get user profile
     * @returns {Promise<Object>} API response
     */
    async getProfile() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'GET',
                headers: this.getAuthHeaders(),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch profile');
            }

            return data;
        } catch (error) {
            console.error('Get profile error:', error);
            throw error;
        }
    }

    /**
     * Update user profile
     * @param {Object} profileData - Profile data to update
     * @returns {Promise<Object>} API response
     */
    async updateProfile(profileData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update profile');
            }

            return data;
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    }

    /**
     * Update role-specific profile information
     * @param {Object} roleData - Role-specific data
     * @returns {Promise<Object>} API response
     */
    async updateRoleProfile(roleData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile/role`, {
                method: 'PUT',
                headers: this.getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ roleData })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update role profile');
            }

            return data;
        } catch (error) {
            console.error('Update role profile error:', error);
            throw error;
        }
    }

    /**
     * Upload profile picture
     * @param {File} file - Image file to upload
     * @returns {Promise<Object>} API response
     */
    async uploadProfilePicture(file) {
        try {
            const formData = new FormData();
            formData.append('profile_picture', file);

            const response = await fetch(`${API_BASE_URL}/auth/profile/upload-picture`, {
                method: 'POST',
                headers: this.getAuthHeadersFormData(),
                credentials: 'include',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to upload profile picture');
            }

            return data;
        } catch (error) {
            console.error('Upload profile picture error:', error);
            throw error;
        }
    }

    /**
     * Register user with profile picture
     * @param {Object} userData - User registration data
     * @param {File} profilePicture - Optional profile picture file
     * @returns {Promise<Object>} API response
     */
    async registerWithProfilePicture(userData, profilePicture = null) {
        try {
            const formData = new FormData();
            
            // Add all user data to form data
            Object.keys(userData).forEach(key => {
                if (userData[key] !== null && userData[key] !== undefined) {
                    if (typeof userData[key] === 'object') {
                        formData.append(key, JSON.stringify(userData[key]));
                    } else {
                        formData.append(key, userData[key]);
                    }
                }
            });

            // Add profile picture if provided
            if (profilePicture) {
                formData.append('profile_picture', profilePicture);
            }

            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                credentials: 'include',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to register user');
            }

            return data;
        } catch (error) {
            console.error('Register with profile picture error:', error);
            throw error;
        }
    }
}

export default new ProfileService();