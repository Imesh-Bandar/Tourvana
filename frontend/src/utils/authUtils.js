/**
 * Authentication Utilities
 * Centralized functions for handling user authentication data
 */

/**
 * Get the current user from localStorage
 * @returns {Object|null} User object or null if not found
 */
export const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    const user = JSON.parse(userStr);
    return user;
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return null;
  }
};

/**
 * Get the current user ID from localStorage
 * @returns {string|null} User ID or null if not found
 */
export const getCurrentUserId = () => {
  const user = getCurrentUser();
  return user ? (user.id || user._id || user.userId) : null;
};

/**
 * Get the current user role from localStorage
 * @returns {string|null} User role or null if not found
 */
export const getCurrentUserRole = () => {
  const user = getCurrentUser();
  return user ? (user.primary_role || user.role) : null;
};

/**
 * Get the authentication token from localStorage
 * @returns {string|null} Token or null if not found
 */
export const getAuthToken = () => {
  return localStorage.getItem('token');
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if user is authenticated
 */
export const isAuthenticated = () => {
  const token = getAuthToken();
  const user = getCurrentUser();
  return !!(token && user);
};

/**
 * Check if user has a specific role
 * @param {string} role - Role to check
 * @returns {boolean} True if user has the role
 */
export const hasRole = (role) => {
  const userRole = getCurrentUserRole();
  return userRole === role;
};

/**
 * Check if user is a tourist
 * @returns {boolean} True if user is a tourist
 */
export const isTourist = () => hasRole('tourist');

/**
 * Check if user is a food provider
 * @returns {boolean} True if user is a food provider
 */
export const isFoodProvider = () => hasRole('food_provider');

/**
 * Check if user is a tour guide
 * @returns {boolean} True if user is a tour guide
 */
export const isTourGuide = () => hasRole('tour_guide');

/**
 * Check if user is an event manager
 * @returns {boolean} True if user is an event manager
 */
export const isEventManager = () => hasRole('event_manager');

/**
 * Check if user is a hotel manager
 * @returns {boolean} True if user is a hotel manager
 */
export const isHotelManager = () => hasRole('hotel_manager');

/**
 * Check if user is an admin
 * @returns {boolean} True if user is an admin
 */
export const isAdmin = () => hasRole('admin');

/**
 * Clear all authentication data from localStorage
 */
export const clearAuthData = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Store user data in localStorage
 * @param {Object} user - User object
 * @param {string} token - Authentication token
 */
export const storeAuthData = (user, token) => {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('token', token);
};

/**
 * Get user display name
 * @returns {string} User's display name or 'User'
 */
export const getUserDisplayName = () => {
  const user = getCurrentUser();
  return user ? (user.name || user.email || 'User') : 'User';
};

/**
 * Get user profile picture URL
 * @returns {string|null} Profile picture URL or null
 */
export const getUserProfilePicture = () => {
  const user = getCurrentUser();
  return user ? user.profile_picture : null;
};

/**
 * Check if user account is verified
 * @returns {boolean} True if user is verified
 */
export const isUserVerified = () => {
  const user = getCurrentUser();
  return user ? user.verification_status === 'verified' : false;
};

/**
 * Get user's provider approval status (for service providers)
 * @returns {string|null} Approval status or null
 */
export const getProviderApprovalStatus = () => {
  const user = getCurrentUser();
  if (!user || !user.roles) return null;
  
  const role = getCurrentUserRole();
  if (!role || role === 'tourist' || role === 'admin') return null;
  
  const roleData = user.roles[role];
  return roleData ? roleData.approval_status : null;
};

/**
 * Check if provider is approved
 * @returns {boolean} True if provider is approved
 */
export const isProviderApproved = () => {
  const status = getProviderApprovalStatus();
  return status === 'approved';
};

export default {
  getCurrentUser,
  getCurrentUserId,
  getCurrentUserRole,
  getAuthToken,
  isAuthenticated,
  hasRole,
  isTourist,
  isFoodProvider,
  isTourGuide,
  isEventManager,
  isHotelManager,
  isAdmin,
  clearAuthData,
  storeAuthData,
  getUserDisplayName,
  getUserProfilePicture,
  isUserVerified,
  getProviderApprovalStatus,
  isProviderApproved
};