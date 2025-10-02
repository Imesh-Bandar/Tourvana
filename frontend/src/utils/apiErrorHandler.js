/**
 * API Error Handler Utility
 * Provides user-friendly error messages for API errors
 */

/**
 * Extract error message from various error formats
 * @param {Error|Object} error - The error object
 * @returns {string} - User-friendly error message
 */
export const getErrorMessage = (error) => {
  // If error is a string, return it directly
  if (typeof error === 'string') {
    return error;
  }

  // Check for error message in various formats
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.response?.data?.error) {
    return error.response.data.error;
  }

  if (error?.message) {
    return error.message;
  }

  if (error?.data?.message) {
    return error.data.message;
  }

  // Network errors
  if (error?.name === 'NetworkError' || error?.message?.includes('Network')) {
    return 'Network error. Please check your internet connection and try again.';
  }

  // Timeout errors
  if (error?.message?.includes('timeout')) {
    return 'Request timed out. Please try again.';
  }

  // Default error message
  return 'An unexpected error occurred. Please try again.';
};

/**
 * Handle different types of API errors and return appropriate user message
 * @param {Error} error - The error object
 * @param {string} context - Context of the error (e.g., 'booking', 'login')
 * @returns {string} - Contextual error message
 */
export const handleApiError = (error, context = '') => {
  const baseMessage = getErrorMessage(error);

  // Handle specific HTTP status codes
  if (error?.response?.status) {
    const status = error.response.status;

    switch (status) {
      case 400:
        return `Invalid request: ${baseMessage}`;
      case 401:
        return 'Your session has expired. Please login again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return context ? `${context} not found.` : 'Resource not found.';
      case 409:
        return `Conflict: ${baseMessage}`;
      case 422:
        return `Validation error: ${baseMessage}`;
      case 429:
        return 'Too many requests. Please try again later.';
      case 500:
      case 502:
      case 503:
        return 'Server error. Please try again later.';
      default:
        return baseMessage;
    }
  }

  // Context-specific error messages
  const contextMessages = {
    booking: 'Unable to complete booking. ',
    login: 'Login failed. ',
    register: 'Registration failed. ',
    profile: 'Unable to update profile. ',
    payment: 'Payment processing failed. ',
    upload: 'File upload failed. ',
  };

  const prefix = contextMessages[context.toLowerCase()] || '';
  return prefix + baseMessage;
};

/**
 * Show user-friendly notification based on error
 * @param {Error} error - The error object
 * @param {Function} notificationFn - Function to show notification (e.g., toast, alert)
 * @param {string} context - Context of the error
 */
export const showErrorNotification = (error, notificationFn, context = '') => {
  const message = handleApiError(error, context);
  
  if (typeof notificationFn === 'function') {
    notificationFn(message, 'error');
  } else {
    console.error(message, error);
  }
};

/**
 * Validate user authentication token
 * @returns {boolean} - True if user is authenticated
 */
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  return !!(token && user);
};

/**
 * Get user ID from localStorage
 * @returns {string|null} - User ID or null
 */
export const getUserId = () => {
  try {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      return userData._id || userData.id || null;
    }
  } catch (error) {
    console.error('Error parsing user data:', error);
  }
  return null;
};

/**
 * Get user role from localStorage
 * @returns {string|null} - User role or null
 */
export const getUserRole = () => {
  try {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      return userData.primary_role || userData.role || null;
    }
  } catch (error) {
    console.error('Error parsing user data:', error);
  }
  return null;
};

/**
 * Clear authentication data
 */
export const clearAuthData = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Check if user has required role
 * @param {string|string[]} requiredRole - Required role(s)
 * @returns {boolean} - True if user has required role
 */
export const hasRole = (requiredRole) => {
  const userRole = getUserRole();
  if (!userRole) return false;

  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(userRole);
  }

  return userRole === requiredRole;
};

/**
 * Format validation errors from API
 * @param {Object} errors - Validation errors object
 * @returns {string} - Formatted error message
 */
export const formatValidationErrors = (errors) => {
  if (!errors || typeof errors !== 'object') {
    return 'Validation failed';
  }

  const errorMessages = Object.entries(errors)
    .map(([field, message]) => {
      const fieldName = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      return `${fieldName}: ${message}`;
    })
    .join('; ');

  return errorMessages || 'Validation failed';
};

export default {
  getErrorMessage,
  handleApiError,
  showErrorNotification,
  isAuthenticated,
  getUserId,
  getUserRole,
  clearAuthData,
  hasRole,
  formatValidationErrors,
};
