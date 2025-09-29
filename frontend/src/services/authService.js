/**
 * Authentication service for API communication
 * Handles all authentication-related API calls
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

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
            const response = await fetch(`${API_BASE_URL}/auth/me`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include' // This will send the cookie
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to get user data');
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
     * Edit user profile
     * @param {Object} profileData - Profile data to update
     * @returns {Promise<Object>} API response
     */
    async editProfile(profileData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(profileData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Profile update failed');
            }

            // Update stored user data if profile update is successful
            if (data.success && data.data) {
                localStorage.setItem('user', JSON.stringify(data.data));
            }

            return data;
        } catch (error) {
            console.error('Edit profile error:', error);
            throw error;
        }
    }

    /**
     * Upload profile picture
     * @param {FormData} formData - Form data containing the image file
     * @returns {Promise<Object>} API response
     */
    async uploadProfilePicture(formData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/upload-profile-picture`, {
                method: 'POST',
                credentials: 'include',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Profile picture upload failed');
            }

            // Update stored user data if upload is successful
            if (data.success && data.data) {
                localStorage.setItem('user', JSON.stringify(data.data.user));
            }

            return data;
        } catch (error) {
            console.error('Profile picture upload error:', error);
            throw error;
        }
    }

    /**
     * Get user profile
     * @returns {Promise<Object>} API response
     */
    async getProfile() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/profile`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to get profile');
            }

            return data;
        } catch (error) {
            console.error('Get profile error:', error);
            throw error;
        }
    }
}

export default new AuthService();