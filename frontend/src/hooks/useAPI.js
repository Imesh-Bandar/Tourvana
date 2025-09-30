/**
 * useAPI Hook - Master API Hook for All Backend Calls
 * 
 * This is the main hook that handles ALL API calls to the backend including:
 * - Authentication (login, register, logout, etc.)
 * - Profile management (get, update, upload images)
 * - Search functionality (providers, suggestions, categories)
 * - Admin operations (dashboard, user management, reports)
 * - Food provider operations
 * - Tour guide operations
 * - Event manager operations
 * - Hotel manager operations
 * 
 * HOW TO ADD NEW API FUNCTIONS:
 * 1. Import the API service if not already imported
 * 2. Add state variables if needed (loading, error, data)
 * 3. Create the function with try-catch error handling
 * 4. Set loading states appropriately
 * 5. Update relevant state with response data
 * 6. Return the function in the return object
 * 7. Add detailed JSDoc comments
 * 8. Add usage examples at the bottom
 */

import { useState, useCallback, useEffect } from 'react';
import { 
  authAPI, 
  profileAPI, 
  adminAPI, 
  searchAPI, 
  foodProviderAPI 
} from '../services/api';

/**
 * Master API hook for all backend operations
 * @returns {Object} All API functions and states
 */
export const useAPI = () => {
  // =================================================================
  // STATE MANAGEMENT - All states for different API operations
  // =================================================================
  
  // Authentication States
  const [user, setUser] = useState(null); // Current authenticated user
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Auth status
  const [authLoading, setAuthLoading] = useState(false); // Auth operations loading
  const [authError, setAuthError] = useState(null); // Auth errors
  
  // Profile States
  const [profile, setProfile] = useState(null); // User profile data
  const [profileLoading, setProfileLoading] = useState(false); // Profile operations loading
  const [profileError, setProfileError] = useState(null); // Profile errors
  const [uploadProgress, setUploadProgress] = useState(0); // File upload progress
  const [isUploading, setIsUploading] = useState(false); // Upload state
  
  // Search States
  const [providers, setProviders] = useState([]); // Search results
  const [searchLoading, setSearchLoading] = useState(false); // Search loading
  const [searchError, setSearchError] = useState(null); // Search errors
  const [suggestions, setSuggestions] = useState([]); // Search suggestions
  const [suggestionsLoading, setSuggestionsLoading] = useState(false); // Suggestions loading
  const [searchPagination, setSearchPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 12,
    hasNextPage: false,
    hasPrevPage: false
  });
  
  // Admin States
  const [adminStats, setAdminStats] = useState(null); // Dashboard statistics
  const [adminUsers, setAdminUsers] = useState([]); // All users for admin
  const [adminLoading, setAdminLoading] = useState(false); // Admin operations loading
  const [adminError, setAdminError] = useState(null); // Admin errors
  const [selectedUser, setSelectedUser] = useState(null); // Selected user details
  const [reportLoading, setReportLoading] = useState(false); // Report generation loading
  const [usersPagination, setUsersPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10,
    hasNextPage: false,
    hasPrevPage: false
  });
  
  // Food Provider States
  const [menuItems, setMenuItems] = useState([]); // Food menu items
  const [foodLoading, setFoodLoading] = useState(false); // Food operations loading
  const [foodError, setFoodError] = useState(null); // Food errors
  
  // General States
  const [globalLoading, setGlobalLoading] = useState(false); // Global loading state
  const [globalError, setGlobalError] = useState(null); // Global error state

  // =================================================================
  // UTILITY FUNCTIONS - Helper functions used across the hook
  // =================================================================
  
  /**
   * Clear specific error type
   * @param {string} errorType - Type of error to clear (auth, profile, search, admin, food, global)
   */
  const clearError = useCallback((errorType = 'global') => {
    switch (errorType) {
      case 'auth':
        setAuthError(null);
        break;
      case 'profile':
        setProfileError(null);
        break;
      case 'search':
        setSearchError(null);
        break;
      case 'admin':
        setAdminError(null);
        break;
      case 'food':
        setFoodError(null);
        break;
      case 'global':
      default:
        setGlobalError(null);
        break;
    }
  }, []);
  
  /**
   * Set error for specific type
   * @param {string} errorType - Type of error to set
   * @param {string} message - Error message
   */
  const setError = useCallback((errorType, message) => {
    switch (errorType) {
      case 'auth':
        setAuthError(message);
        break;
      case 'profile':
        setProfileError(message);
        break;
      case 'search':
        setSearchError(message);
        break;
      case 'admin':
        setAdminError(message);
        break;
      case 'food':
        setFoodError(message);
        break;
      case 'global':
      default:
        setGlobalError(message);
        break;
    }
  }, []);

  // =================================================================
  // AUTHENTICATION API FUNCTIONS
  // =================================================================
  
  /**
   * User login function
   * @param {Object} credentials - Email and password
   * @returns {Promise<boolean>} Success status
   */
  const login = useCallback(async (credentials) => {
    try {
      // Clear any previous auth errors
      clearError('auth');
      // Set auth loading to true
      setAuthLoading(true);
      
      // Call the login API
      const response = await authAPI.login(credentials);
      
      if (response.success) {
        // Store token in localStorage
        localStorage.setItem('token', response.token);
        // Update user state
        setUser(response.user);
        setIsAuthenticated(true);
        // Return success
        return true;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err) {
      setError('auth', err.message);
      setIsAuthenticated(false);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [clearError, setError]);

  /**
   * User registration function
   * @param {Object} userData - Registration data
   * @returns {Promise<boolean>} Success status
   */
  const register = useCallback(async (userData) => {
    try {
      clearError('auth');
      setAuthLoading(true);
      
      const response = await authAPI.register(userData);
      
      if (response.success) {
        return true;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err) {
      setError('auth', err.message);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [clearError, setError]);

  /**
   * User logout function
   */
  const logout = useCallback(async () => {
    try {
      setAuthLoading(true);
      // Call logout API (optional)
      await authAPI.logout();
    } catch (err) {
      console.error('Logout API error:', err);
    } finally {
      // Clear local storage and state regardless of API response
      localStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
      setProfile(null);
      setAuthLoading(false);
    }
  }, []);

  /**
   * Get current user data
   * @returns {Promise<Object>} User data
   */
  const getCurrentUser = useCallback(async () => {
    try {
      setAuthLoading(true);
      clearError('auth');
      
      const response = await authAPI.getCurrentUser();
      
      if (response.success) {
        setUser(response.user);
        setIsAuthenticated(true);
        return response.user;
      } else {
        throw new Error(response.message || 'Failed to get user data');
      }
    } catch (err) {
      setError('auth', err.message);
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('token');
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Forgot password function
   * @param {string} email - Email address
   * @returns {Promise<boolean>} Success status
   */
  const forgotPassword = useCallback(async (email) => {
    try {
      clearError('auth');
      setAuthLoading(true);
      
      const response = await authAPI.forgotPassword(email);
      
      if (response.success) {
        return true;
      } else {
        throw new Error(response.message || 'Failed to send reset email');
      }
    } catch (err) {
      setError('auth', err.message);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Reset password function
   * @param {string} token - Reset token
   * @param {Object} passwords - New password data
   * @returns {Promise<boolean>} Success status
   */
  const resetPassword = useCallback(async (token, passwords) => {
    try {
      clearError('auth');
      setAuthLoading(true);
      
      const response = await authAPI.resetPassword(token, passwords);
      
      if (response.success) {
        return true;
      } else {
        throw new Error(response.message || 'Password reset failed');
      }
    } catch (err) {
      setError('auth', err.message);
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [clearError, setError]);

  // =================================================================
  // PROFILE API FUNCTIONS
  // =================================================================

  /**
   * Get user profile
   * @returns {Promise<Object>} Profile data
   */
  const getProfile = useCallback(async () => {
    try {
      clearError('profile');
      setProfileLoading(true);
      
      const response = await profileAPI.getProfile();
      
      if (response.success) {
        setProfile(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get profile');
      }
    } catch (err) {
      setError('profile', err.message);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Update user profile with file uploads
   * @param {Object} profileData - Profile data
   * @param {File} profilePicture - Profile picture file (optional)
   * @param {FileList} verificationDocuments - Documents (optional)
   * @returns {Promise<boolean>} Success status
   */
  const updateProfile = useCallback(async (profileData, profilePicture = null, verificationDocuments = null) => {
    try {
      clearError('profile');
      setProfileLoading(true);
      setIsUploading(true);
      setUploadProgress(0);
      
      // Create FormData
      const formData = new FormData();
      
      // Add profile data
      Object.keys(profileData).forEach(key => {
        if (profileData[key] !== undefined && profileData[key] !== null) {
          if (typeof profileData[key] === 'object' && !Array.isArray(profileData[key])) {
            formData.append(key, JSON.stringify(profileData[key]));
          } else if (Array.isArray(profileData[key])) {
            formData.append(key, JSON.stringify(profileData[key]));
          } else {
            formData.append(key, profileData[key]);
          }
        }
      });
      
      // Add files
      if (profilePicture && profilePicture instanceof File) {
        formData.append('profile_picture', profilePicture);
        setUploadProgress(30);
      }
      
      if (verificationDocuments && verificationDocuments.length > 0) {
        Array.from(verificationDocuments).forEach(doc => {
          formData.append('verification_documents', doc);
        });
        setUploadProgress(60);
      }
      
      setUploadProgress(90);
      
      const response = await profileAPI.updateProfile(formData);
      
      if (response.success) {
        setProfile(response.data);
        setUploadProgress(100);
        setTimeout(() => setUploadProgress(0), 1000);
        return true;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (err) {
      setError('profile', err.message);
      setUploadProgress(0);
      return false;
    } finally {
      setProfileLoading(false);
      setIsUploading(false);
    }
  }, [clearError, setError]);

  /**
   * Upload profile picture only
   * @param {File} file - Image file
   * @returns {Promise<string>} Image URL on success
   */
  const uploadProfilePicture = useCallback(async (file) => {
    try {
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select a valid image file');
      }
      
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image size must be less than 5MB');
      }
      
      clearError('profile');
      setProfileLoading(true);
      setIsUploading(true);
      setUploadProgress(0);
      
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 100);
      
      const response = await profileAPI.uploadProfilePicture(file);
      
      clearInterval(progressInterval);
      
      if (response.success) {
        if (profile) {
          setProfile(prev => ({
            ...prev,
            profile_picture: response.data.profile_picture
          }));
        }
        setUploadProgress(100);
        setTimeout(() => setUploadProgress(0), 1000);
        return response.data.profile_picture;
      } else {
        throw new Error(response.message || 'Image upload failed');
      }
    } catch (err) {
      setError('profile', err.message);
      setUploadProgress(0);
      return null;
    } finally {
      setProfileLoading(false);
      setIsUploading(false);
    }
  }, [profile, clearError, setError]);

  // =================================================================
  // SEARCH API FUNCTIONS
  // =================================================================

  /**
   * Search providers with filters
   * @param {Object} filters - Search filters
   * @param {number} page - Page number
   * @returns {Promise<Object>} Search results
   */
  const searchProviders = useCallback(async (filters = {}, page = 1) => {
    try {
      clearError('search');
      setSearchLoading(true);
      
      const searchParams = {
        ...filters,
        page: page.toString(),
        limit: searchPagination.pageSize.toString()
      };
      
      const response = await searchAPI.searchProviders(searchParams);
      
      if (response.success) {
        setProviders(response.data.providers);
        setSearchPagination({
          currentPage: response.data.pagination.currentPage,
          totalPages: response.data.pagination.totalPages,
          totalCount: response.data.pagination.totalCount,
          pageSize: response.data.pagination.pageSize,
          hasNextPage: response.data.pagination.hasNextPage,
          hasPrevPage: response.data.pagination.hasPrevPage
        });
        return response.data;
      } else {
        throw new Error(response.message || 'Search failed');
      }
    } catch (err) {
      setError('search', err.message);
      setProviders([]);
      return null;
    } finally {
      setSearchLoading(false);
    }
  }, [searchPagination.pageSize, clearError, setError]);

  /**
   * Get providers by category
   * @param {string} category - Provider category
   * @param {Object} options - Additional options
   * @returns {Promise<Array>} Category providers
   */
  const getProvidersByCategory = useCallback(async (category, options = {}) => {
    try {
      clearError('search');
      setSearchLoading(true);
      
      const response = await searchAPI.getProvidersByCategory(category, options);
      
      if (response.success) {
        return response.data.providers;
      } else {
        throw new Error(response.message || 'Failed to get category providers');
      }
    } catch (err) {
      setError('search', err.message);
      return [];
    } finally {
      setSearchLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Get provider details
   * @param {string} providerId - Provider ID
   * @returns {Promise<Object>} Provider details
   */
  const getProviderDetails = useCallback(async (providerId) => {
    try {
      clearError('search');
      setSearchLoading(true);
      
      const response = await searchAPI.getProviderDetails(providerId);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get provider details');
      }
    } catch (err) {
      setError('search', err.message);
      return null;
    } finally {
      setSearchLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Get search suggestions
   * @param {string} query - Search query
   * @param {string} type - Suggestion type
   * @returns {Promise<Array>} Suggestions
   */
  const getSearchSuggestions = useCallback(async (query, type = 'all') => {
    try {
      if (!query || query.length < 2) {
        setSuggestions([]);
        return [];
      }
      
      setSuggestionsLoading(true);
      
      const response = await searchAPI.getSearchSuggestions(query, type);
      
      if (response.success) {
        setSuggestions(response.data.suggestions);
        return response.data.suggestions;
      } else {
        setSuggestions([]);
        return [];
      }
    } catch (err) {
      setSuggestions([]);
      return [];
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  /**
   * Clear search suggestions
   */
  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  // =================================================================
  // ADMIN API FUNCTIONS
  // =================================================================

  /**
   * Get admin dashboard statistics
   * @returns {Promise<Object>} Dashboard stats
   */
  const getDashboardStats = useCallback(async () => {
    try {
      clearError('admin');
      setAdminLoading(true);
      
      const response = await adminAPI.getDashboardStats();
      
      if (response.success) {
        setAdminStats(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get dashboard stats');
      }
    } catch (err) {
      setError('admin', err.message);
      return null;
    } finally {
      setAdminLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Get all users for admin
   * @param {Object} filters - User filters
   * @param {number} page - Page number
   * @returns {Promise<Object>} Users data
   */
  const getAllUsers = useCallback(async (filters = {}, page = 1) => {
    try {
      clearError('admin');
      setAdminLoading(true);
      
      const params = {
        ...filters,
        page: page.toString(),
        limit: usersPagination.pageSize.toString()
      };
      
      const response = await adminAPI.getAllUsers(params);
      
      if (response.success) {
        setAdminUsers(response.data.users);
        setUsersPagination({
          currentPage: response.data.pagination.currentPage,
          totalPages: response.data.pagination.totalPages,
          totalCount: response.data.pagination.totalCount,
          pageSize: response.data.pagination.pageSize || usersPagination.pageSize,
          hasNextPage: response.data.pagination.hasNextPage,
          hasPrevPage: response.data.pagination.hasPrevPage
        });
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get users');
      }
    } catch (err) {
      setError('admin', err.message);
      setAdminUsers([]);
      return null;
    } finally {
      setAdminLoading(false);
    }
  }, [usersPagination.pageSize, clearError, setError]);

  /**
   * Get user details by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User details
   */
  const getUserDetails = useCallback(async (userId) => {
    try {
      clearError('admin');
      setAdminLoading(true);
      
      const response = await adminAPI.getUserDetails(userId);
      
      if (response.success) {
        setSelectedUser(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get user details');
      }
    } catch (err) {
      setError('admin', err.message);
      return null;
    } finally {
      setAdminLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Update user status
   * @param {string} userId - User ID
   * @param {boolean} isActive - Active status
   * @returns {Promise<boolean>} Success status
   */
  const updateUserStatus = useCallback(async (userId, isActive) => {
    try {
      clearError('admin');
      setAdminLoading(true);
      
      const response = await adminAPI.updateUserStatus(userId, { is_active: isActive });
      
      if (response.success) {
        setAdminUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId 
              ? { ...user, is_active: isActive }
              : user
          )
        );
        
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser(prev => ({ ...prev, is_active: isActive }));
        }
        
        return true;
      } else {
        throw new Error(response.message || 'Failed to update user status');
      }
    } catch (err) {
      setError('admin', err.message);
      return false;
    } finally {
      setAdminLoading(false);
    }
  }, [selectedUser, clearError, setError]);

  /**
   * Update provider status (approve/reject)
   * @param {string} userId - Provider user ID
   * @param {string} status - 'approved' or 'rejected'
   * @param {string} comments - Optional comments
   * @returns {Promise<boolean>} Success status
   */
  const updateProviderStatus = useCallback(async (userId, status, comments = '') => {
    try {
      clearError('admin');
      setAdminLoading(true);
      
      if (!['approved', 'rejected'].includes(status)) {
        throw new Error('Invalid status. Must be "approved" or "rejected"');
      }
      
      const response = await adminAPI.updateProviderStatus(userId, { 
        status, 
        comments 
      });
      
      if (response.success) {
        setAdminUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId 
              ? { 
                  ...user, 
                  verification_status: status === 'approved' ? 'verified' : 'rejected'
                }
              : user
          )
        );
        
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser(prev => ({ 
            ...prev, 
            verification_status: status === 'approved' ? 'verified' : 'rejected'
          }));
        }
        
        return true;
      } else {
        throw new Error(response.message || 'Failed to update provider status');
      }
    } catch (err) {
      setError('admin', err.message);
      return false;
    } finally {
      setAdminLoading(false);
    }
  }, [selectedUser, clearError, setError]);

  /**
   * Generate user report
   * @param {Object} filters - Report filters
   * @param {string} format - Report format ('json' or 'csv')
   * @returns {Promise<Object|boolean>} Report data or download success
   */
  const generateUserReport = useCallback(async (filters = {}, format = 'json') => {
    try {
      clearError('admin');
      setReportLoading(true);
      
      if (format === 'csv') {
        const blob = await adminAPI.downloadUserReportCSV(filters);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `user-report-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        return true;
      } else {
        const response = await adminAPI.generateUserReport(filters);
        if (response.success) {
          return response.data;
        } else {
          throw new Error(response.message || 'Failed to generate report');
        }
      }
    } catch (err) {
      setError('admin', err.message);
      return null;
    } finally {
      setReportLoading(false);
    }
  }, [clearError, setError]);

  // =================================================================
  // FOOD PROVIDER API FUNCTIONS
  // =================================================================

  /**
   * Get all menu items for food provider
   * @param {Object} params - Query parameters
   * @returns {Promise<Array>} Menu items
   */
  const getAllMenuItems = useCallback(async (params = {}) => {
    try {
      clearError('food');
      setFoodLoading(true);
      
      const response = await foodProviderAPI.getAllMenuItems(params);
      
      if (response.success) {
        setMenuItems(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get menu items');
      }
    } catch (err) {
      setError('food', err.message);
      return [];
    } finally {
      setFoodLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Create menu item
   * @param {Object} itemData - Menu item data
   * @returns {Promise<boolean>} Success status
   */
  const createMenuItem = useCallback(async (itemData) => {
    try {
      clearError('food');
      setFoodLoading(true);
      
      const response = await foodProviderAPI.createMenuItem(itemData);
      
      if (response.success) {
        // Refresh menu items
        await getAllMenuItems();
        return true;
      } else {
        throw new Error(response.message || 'Failed to create menu item');
      }
    } catch (err) {
      setError('food', err.message);
      return false;
    } finally {
      setFoodLoading(false);
    }
  }, [getAllMenuItems, clearError, setError]);

  /**
   * Update menu item
   * @param {string} itemId - Item ID
   * @param {Object} itemData - Updated item data
   * @returns {Promise<boolean>} Success status
   */
  const updateMenuItem = useCallback(async (itemId, itemData) => {
    try {
      clearError('food');
      setFoodLoading(true);
      
      const response = await foodProviderAPI.updateMenuItem(itemId, itemData);
      
      if (response.success) {
        // Update local state
        setMenuItems(prevItems => 
          prevItems.map(item => 
            item.id === itemId 
              ? { ...item, ...itemData }
              : item
          )
        );
        return true;
      } else {
        throw new Error(response.message || 'Failed to update menu item');
      }
    } catch (err) {
      setError('food', err.message);
      return false;
    } finally {
      setFoodLoading(false);
    }
  }, [clearError, setError]);

  /**
   * Delete menu item
   * @param {string} itemId - Item ID
   * @returns {Promise<boolean>} Success status
   */
  const deleteMenuItem = useCallback(async (itemId) => {
    try {
      clearError('food');
      setFoodLoading(true);
      
      const response = await foodProviderAPI.deleteMenuItem(itemId);
      
      if (response.success) {
        // Remove from local state
        setMenuItems(prevItems => 
          prevItems.filter(item => item.id !== itemId)
        );
        return true;
      } else {
        throw new Error(response.message || 'Failed to delete menu item');
      }
    } catch (err) {
      setError('food', err.message);
      return false;
    } finally {
      setFoodLoading(false);
    }
  }, [clearError, setError]);

  // =================================================================
  // INITIALIZATION AND CLEANUP
  // =================================================================

  /**
   * Initialize authentication on hook mount
   */
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        await getCurrentUser();
      }
    };
    
    initializeAuth();
  }, [getCurrentUser]);

  /**
   * Reset all states (useful for logout)
   */
  const resetAllStates = useCallback(() => {
    // Auth states
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
    
    // Profile states
    setProfile(null);
    setProfileError(null);
    setUploadProgress(0);
    setIsUploading(false);
    
    // Search states
    setProviders([]);
    setSearchError(null);
    setSuggestions([]);
    setSearchPagination({
      currentPage: 1,
      totalPages: 1,
      totalCount: 0,
      pageSize: 12,
      hasNextPage: false,
      hasPrevPage: false
    });
    
    // Admin states
    setAdminStats(null);
    setAdminUsers([]);
    setAdminError(null);
    setSelectedUser(null);
    setUsersPagination({
      currentPage: 1,
      totalPages: 1,
      totalCount: 0,
      pageSize: 10,
      hasNextPage: false,
      hasPrevPage: false
    });
    
    // Food provider states
    setMenuItems([]);
    setFoodError(null);
    
    // Global states
    setGlobalError(null);
  }, []);

  // =================================================================
  // RETURN ALL FUNCTIONS AND STATES
  // =================================================================

  return {
    // =================================================================
    // STATES - All state variables organized by category
    // =================================================================
    
    // Authentication States
    user,                    // Current authenticated user
    isAuthenticated,         // Authentication status boolean
    authLoading,            // Auth operations loading state
    authError,              // Auth-specific errors
    
    // Profile States
    profile,                // User profile data
    profileLoading,         // Profile operations loading
    profileError,           // Profile-specific errors
    uploadProgress,         // File upload progress (0-100)
    isUploading,           // Upload state boolean
    
    // Search States
    providers,              // Search results array
    searchLoading,          // Search operations loading
    searchError,            // Search-specific errors
    suggestions,            // Search suggestions array
    suggestionsLoading,     // Suggestions loading state
    searchPagination,       // Search pagination object
    
    // Admin States
    adminStats,             // Dashboard statistics
    adminUsers,             // All users array for admin
    adminLoading,           // Admin operations loading
    adminError,             // Admin-specific errors
    selectedUser,           // Selected user details
    reportLoading,          // Report generation loading
    usersPagination,        // Users pagination object
    
    // Food Provider States
    menuItems,              // Food menu items array
    foodLoading,            // Food operations loading
    foodError,              // Food-specific errors
    
    // General States
    globalLoading,          // Global loading state
    globalError,            // Global error state
    
    // =================================================================
    // AUTHENTICATION FUNCTIONS
    // =================================================================
    login,                  // User login
    register,               // User registration
    logout,                 // User logout
    getCurrentUser,         // Get current user data
    forgotPassword,         // Forgot password
    resetPassword,          // Reset password
    
    // =================================================================
    // PROFILE FUNCTIONS
    // =================================================================
    getProfile,             // Get user profile
    updateProfile,          // Update profile with files
    uploadProfilePicture,   // Upload profile picture only
    
    // =================================================================
    // SEARCH FUNCTIONS
    // =================================================================
    searchProviders,        // Search providers with filters
    getProvidersByCategory, // Get providers by category
    getProviderDetails,     // Get provider details
    getSearchSuggestions,   // Get search suggestions
    clearSuggestions,       // Clear search suggestions
    
    // =================================================================
    // ADMIN FUNCTIONS
    // =================================================================
    getDashboardStats,      // Get dashboard statistics
    getAllUsers,            // Get all users for admin
    getUserDetails,         // Get user details by ID
    updateUserStatus,       // Update user active status
    updateProviderStatus,   // Approve/reject providers
    generateUserReport,     // Generate user reports
    
    // =================================================================
    // FOOD PROVIDER FUNCTIONS
    // =================================================================
    getAllMenuItems,        // Get all menu items
    createMenuItem,         // Create new menu item
    updateMenuItem,         // Update menu item
    deleteMenuItem,         // Delete menu item
    
    // =================================================================
    // UTILITY FUNCTIONS
    // =================================================================
    clearError,             // Clear specific error types
    setError,               // Set specific error types
    resetAllStates,         // Reset all states (for logout)
  };
};

/**
 * =================================================================
 * HOW TO USE THIS HOOK IN COMPONENTS
 * =================================================================
 * 
 * BASIC USAGE:
 * 
 * import { useAPI } from '../hooks/useAPI';
 * 
 * function MyComponent() {
 *   const { 
 *     // States you need
 *     user, 
 *     authLoading, 
 *     authError,
 *     providers,
 *     searchLoading,
 *     
 *     // Functions you need
 *     login, 
 *     searchProviders,
 *     clearError
 *   } = useAPI();
 *   
 *   // Use the functions
 *   const handleLogin = async (credentials) => {
 *     const success = await login(credentials);
 *     if (success) {
 *       console.log('Logged in successfully!');
 *     }
 *   };
 *   
 *   const handleSearch = async (filters) => {
 *     const results = await searchProviders(filters);
 *     if (results) {
 *       console.log('Search results:', results.providers);
 *     }
 *   };
 *   
 *   return (
 *     <div>
 *       {authError && (
 *         <div className="error">
 *           {authError}
 *           <button onClick={() => clearError('auth')}>×</button>
 *         </div>
 *       )}
 *       
 *       {authLoading ? (
 *         <div>Loading...</div>
 *       ) : (
 *         <div>
 *           {user ? (
 *             <div>Welcome, {user.name}!</div>
 *           ) : (
 *             <button onClick={() => handleLogin({email: 'test@test.com', password: 'password'})}>
 *               Login
 *             </button>
 *           )}
 *         </div>
 *       )}
 *       
 *       <div>
 *         <button onClick={() => handleSearch({provider_type: 'food_provider'})}>
 *           Search Food Providers
 *         </button>
 *         
 *         {searchLoading ? (
 *           <div>Searching...</div>
 *         ) : (
 *           <div>
 *             {providers.map(provider => (
 *               <div key={provider.id}>{provider.name}</div>
 *             ))}
 *           </div>
 *         )}
 *       </div>
 *     </div>
 *   );
 * }
 * 
 * =================================================================
 * HOW TO ADD NEW API FUNCTIONS
 * =================================================================
 * 
 * STEP 1: Add to API service (if not exists)
 * In /services/api.js, add your new API function:
 * 
 * export const newAPI = {
 *   newFunction: async (params) => {
 *     return apiCall('/new-endpoint', {
 *       method: 'POST',
 *       body: JSON.stringify(params),
 *       auth: true,
 *     });
 *   },
 * };
 * 
 * STEP 2: Import the API service
 * At the top of this file, import your new API:
 * 
 * import { newAPI } from '../services/api';
 * 
 * STEP 3: Add state variables (if needed)
 * In the state management section:
 * 
 * const [newData, setNewData] = useState(null);
 * const [newLoading, setNewLoading] = useState(false);
 * const [newError, setNewError] = useState(null);
 * 
 * STEP 4: Create the hook function
 * Add your function following the pattern:
 * 
 * const newFunction = useCallback(async (params) => {
 *   try {
 *     clearError('new'); // Clear specific error type
 *     setNewLoading(true);
 *     
 *     const response = await newAPI.newFunction(params);
 *     
 *     if (response.success) {
 *       setNewData(response.data); // Update relevant state
 *       return response.data;
 *     } else {
 *       throw new Error(response.message || 'Operation failed');
 *     }
 *   } catch (err) {
 *     setError('new', err.message); // Set specific error
 *     return null;
 *   } finally {
 *     setNewLoading(false);
 *   }
 * }, [clearError, setError]);
 * 
 * STEP 5: Add to clearError function
 * Update the clearError function to handle your error type:
 * 
 * case 'new':
 *   setNewError(null);
 *   break;
 * 
 * STEP 6: Add to setError function
 * Update the setError function:
 * 
 * case 'new':
 *   setNewError(message);
 *   break;
 * 
 * STEP 7: Add to return object
 * In the return statement, add your new states and functions:
 * 
 * return {
 *   // ... existing returns
 *   
 *   // New States
 *   newData,
 *   newLoading,
 *   newError,
 *   
 *   // New Functions
 *   newFunction,
 * };
 * 
 * STEP 8: Update JSDoc comments
 * Add documentation for your new function with usage examples.
 * 
 * That's it! Your new API function is now available throughout the app.
 * 
 * =================================================================
 * EXAMPLE: Adding a booking function
 * =================================================================
 * 
 * // 1. API service (in services/api.js)
 * export const bookingAPI = {
 *   createBooking: async (bookingData) => {
 *     return apiCall('/bookings', {
 *       method: 'POST',
 *       body: JSON.stringify(bookingData),
 *       auth: true,
 *     });
 *   },
 * };
 * 
 * // 2. Import in useAPI hook
 * import { bookingAPI } from '../services/api';
 * 
 * // 3. Add states
 * const [bookings, setBookings] = useState([]);
 * const [bookingLoading, setBookingLoading] = useState(false);
 * const [bookingError, setBookingError] = useState(null);
 * 
 * // 4. Add function
 * const createBooking = useCallback(async (bookingData) => {
 *   try {
 *     clearError('booking');
 *     setBookingLoading(true);
 *     
 *     const response = await bookingAPI.createBooking(bookingData);
 *     
 *     if (response.success) {
 *       setBookings(prev => [...prev, response.data]);
 *       return response.data;
 *     } else {
 *       throw new Error(response.message || 'Booking failed');
 *     }
 *   } catch (err) {
 *     setError('booking', err.message);
 *     return null;
 *   } finally {
 *     setBookingLoading(false);
 *   }
 * }, [clearError, setError]);
 * 
 * // 5. Update clearError and setError functions
 * // 6. Add to return object
 * // 7. Use in components:
 * 
 * const { createBooking, bookingLoading, bookingError } = useAPI();
 * 
 * const handleBooking = async (data) => {
 *   const booking = await createBooking(data);
 *   if (booking) {
 *     alert('Booking created successfully!');
 *   }
 * };
 */

export default useAPI;