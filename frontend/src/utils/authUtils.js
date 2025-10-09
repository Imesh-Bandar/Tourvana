/**
 * ========================================
 * AUTHENTICATION UTILITIES
 * ========================================
 * 
 * Helper functions for managing user authentication data.
 * These functions interact with browser's localStorage to:
 * - Store and retrieve user information
 * - Manage authentication tokens
 * - Check if user is logged in
 * 
 * WHY WE USE LOCALSTORAGE:
 * - Keeps user logged in even after closing browser
 * - Fast access to user data without server calls
 * - Works offline
 * 
 * SECURITY NOTE:
 * - Never store sensitive data like passwords here
 * - Only store tokens and basic user info
 * - Tokens expire automatically for security
 */

/**
 * Get the current user from localStorage
 * @returns {Object|null} User object or null if not found/invalid
 */
export const getCurrentUser = () => {
  try {
    const userJson = localStorage.getItem('user');
    if (!userJson) return null;
    return JSON.parse(userJson);
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return null;
  }
};

/**
 * Get the user ID from localStorage
 * @returns {string|null} User ID or null if not found
 */
export const getUserId = () => {
  const user = getCurrentUser();
  return user?.id || user?._id || null;
};

/**
 * Get the current user ID - alias for getUserId for backward compatibility
 * @returns {string|null} User ID or null if not found
 */
export const getCurrentUserId = () => {
  return getUserId();
};

/**
 * Get the user's authentication token
 * @returns {string|null} Token or null if not found
 */
export const getAuthToken = () => {
  const token = localStorage.getItem('token');

  // Basic validation - check if it looks like a JWT (has 3 parts)
  if (token && token.split('.').length !== 3) {
    console.error('Malformed token detected, clearing...');
    localStorage.removeItem('token');
    return null;
  }

  return token;
};

/**
 * Get the user's role
 * @returns {string|null} User role or null if not found
 */
export const getUserRole = () => {
  const user = getCurrentUser();
  return user?.role || user?.primary_role || null;
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if authenticated
 */
export const isAuthenticated = () => {
  return !!getAuthToken() && !!getCurrentUser();
};

/**
 * Store user data in localStorage
 * @param {Object} userData User data to store
 * @param {string} token Authentication token
 */
export const storeUserData = (userData, token) => {
  localStorage.setItem('user', JSON.stringify(userData));
  if (token) {
    localStorage.setItem('token', token);
  }
};

/**
 * Store authentication data - combines both user data and token
 * This function is needed by AuthContext.jsx
 * @param {Object} userData User data object
 * @param {string} token JWT token
 */
export const storeAuthData = (userData, token) => {
  localStorage.setItem('user', JSON.stringify(userData));
  localStorage.setItem('token', token);

  // Store the auth token separately as well for API requests
  if (token) {
    localStorage.setItem('auth_token', token);
  }
};

/**
 * Clear user data from localStorage
 */
export const clearUserData = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

/**
 * Clear all authentication data from localStorage
 * This function is missing in the original file
 */
export const clearAuthData = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.removeItem('auth_token');
  localStorage.removeItem('refresh_token');
};