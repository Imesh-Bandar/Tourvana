/**
 * Authentication service for API communication
 * Handles all authentication-related API calls
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';
const BACKEND_URL = 'http://localhost:8085';

class AuthService {
    /**
     * User login
     * @param {Object} credentials - User login credentials
     * @param {string} credentials.email - User email
     * @param {string} credentials.password - User password
     * @returns {Promise<Object>} API response
     */
    async login(credentials) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include', // Include cookies for HTTP-only auth tokens
                body: JSON.stringify(credentials)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Process profile picture URL if exists
            if (data.user && data.user.profile_picture) {
                data.user.profile_picture = this.getFullImageUrl(data.user.profile_picture);
            }

            // Store token in localStorage for client-side access if provided
            if (data.token) {
                localStorage.setItem('auth_token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }

            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    /**
     * User registration
     * @param {Object} userData - User registration data
     * @returns {Promise<Object>} API response
     */
    async register(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // Store token and user data if registration is successful
            if (data.token) {
                localStorage.setItem('auth_token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }

            return data;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    /**
     * User logout
     * @returns {Promise<Object>} API response
     */
    async logout() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            });

            const data = await response.json();

            // Clear local storage regardless of API response
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');

            return data;
        } catch (error) {
            console.error('Logout error:', error);
            // Still clear local storage even if API call fails
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            throw error;
        }
    }

    /**
     * Forgot password request
     * @param {string} email - User email
     * @returns {Promise<Object>} API response
     */
    async forgotPassword(email) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to send reset email');
            }

            return data;
        } catch (error) {
            console.error('Forgot password error:', error);
            throw error;
        }
    }

    /**
     * Reset password with token
     * @param {string} token - Reset token
     * @param {string} password - New password
     * @param {string} confirmPassword - Confirm new password
     * @returns {Promise<Object>} API response
     */
    async resetPassword(token, password, confirmPassword) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/reset-password/${token}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ password, confirmPassword })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Password reset failed');
            }

            return data;
        } catch (error) {
            console.error('Reset password error:', error);
            throw error;
        }
    }

    /**
     * Get current user profile
     * @returns {Promise<Object>} API response
     */
    async getCurrentUser() {
        try {
            const token = localStorage.getItem('auth_token');
            
            const response = await fetch(`${API_BASE_URL}/auth/me`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to get user data');
            }

            // Process profile picture URL if exists
            if (data.data && data.data.profile_picture) {
                data.data.profile_picture = this.getFullImageUrl(data.data.profile_picture);
            } else if (data.user && data.user.profile_picture) {
                data.user.profile_picture = this.getFullImageUrl(data.user.profile_picture);
            }

            return data;
        } catch (error) {
            console.error('Get current user error:', error);
            throw error;
        }
    }

    /**
     * Get stored user data from localStorage
     * @returns {Object|null} User data or null if not found
     */
    getStoredUser() {
        try {
            const user = localStorage.getItem('user');
            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.error('Error parsing stored user data:', error);
            return null;
        }
    }

    /**
     * Get stored auth token
     * @returns {string|null} Auth token or null if not found
     */
    getStoredToken() {
        return localStorage.getItem('auth_token');
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} Authentication status
     */
    isAuthenticated() {
        const token = this.getStoredToken();
        const user = this.getStoredUser();
        return !!(token && user);
    }

    /**
     * Check if user has admin role
     * @returns {boolean} Admin status
     */
    isAdmin() {
        const user = this.getStoredUser();
        return user && user.role === 'admin';
    }

    /**
     * Update user profile
     * @param {Object} profileData - User profile data to update
     * @returns {Promise<Object>} API response
     */
    async updateProfile(profileData) {
        try {
            const token = localStorage.getItem('auth_token');
            
            const response = await fetch(`${API_BASE_URL}/auth/edit/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                credentials: 'include',
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update profile');
            }

            // Update stored user data if successful
            if (data.data) {
                localStorage.setItem('user', JSON.stringify(data.data));
            }

            return data;
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    }

    /**
     * Upload profile picture
     * @param {File} file - Image file to upload
     * @returns {Promise<Object>} API response with image URL
     */
    async uploadProfilePicture(file) {
        try {
            const token = localStorage.getItem('auth_token');
            const formData = new FormData();
            formData.append('profile_picture', file);

            const response = await fetch(`${API_BASE_URL}/auth/upload-profile-picture`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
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
     * Get full image URL
     * @param {string} url - Image URL or path
     * @returns {string} Full image URL
     */
    getFullImageUrl(url) {
        if (!url) return null;
        
        // If it's already a full URL, return as is
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        
        // Otherwise, prepend backend URL
        return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
    }
}

export default new AuthService();