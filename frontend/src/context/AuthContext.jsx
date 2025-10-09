/**
 * Authentication Context
 * 
 * This file manages user login/logout for the entire app.
 * Think of it as a central hub that:
 * - Stores who is currently logged in
 * - Provides login/logout functions
 * - Checks if user is authenticated
 * 
 * How to use in any component:
 * import { useAuth } from '../context/AuthContext';
 * const { user, login, logout } = useAuth();
 */

import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import { getCurrentUser, getCurrentUserId, storeAuthData, clearAuthData } from '../utils/authUtils';

// Create context - this allows us to share auth data across all components
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * Wraps the entire app to provide authentication functionality
 */
const AuthProvider = ({ children }) => {
  // State variables to track authentication
  const [user, setUser] = useState(null);          // Stores logged-in user info (null if not logged in)
  const [loading, setLoading] = useState(true);    // Shows if we're checking login status
  const [error, setError] = useState(null);        // Stores any error messages

  // When app starts, check if user is already logged in
  // This runs once when the component first loads
  useEffect(() => {
    checkAuthStatus();
  }, []);

  /**
   * Check Authentication Status
   * Verifies if user is logged in when app loads
   */
  const checkAuthStatus = async () => {
    // Get user data from browser storage
    const storedUser = getCurrentUser();

    if (storedUser) {
      try {
        // Step 1: Use stored data for instant load (better UX)
        setUser(storedUser);

        // Step 2: Verify with server that login is still valid
        const response = await authAPI.getCurrentUser();
        if (response.success) {
          const userData = response.user || response.data?.user;
          setUser(userData);
          storeAuthData(userData, localStorage.getItem('auth_token'));
        }
      } catch (err) {
        // If verification fails, clear everything and log user out
        console.error('Auth check failed:', err);
        clearAuthData();
        setUser(null);
      }
    } else {
      // No stored user found, user is not logged in
      setUser(null);
    }
    setLoading(false);
  };

  /**
   * Login Function
   * @param {Object} credentials - Email and password
   * @returns {Object} Success status and user data
   * 
   * How to use:
   * const { login } = useAuth();
   * await login({ email: 'user@example.com', password: '12345' });
   */
  const login = async (credentials) => {
    try {
      setError(null);  // Clear any previous errors
      
      // Send login request to server
      const response = await authAPI.login(credentials);

      if (response.success) {
        // Save user info and token in browser storage
        storeAuthData(response.user, response.token);
        
        // Update state to reflect logged-in user
        setUser(response.user);
        
        return { success: true, user: response.user };
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Register Function
   * Creates a new user account
   * @param {Object} userData - User registration information
   * @returns {Object} Success status and user data
   */
  const register = async (userData) => {
    try {
      setError(null);  // Clear any previous errors

      // Format role-specific data (for tour guides)
      if (userData.role === 'tour_guide' && userData.tour_guide) {
        // Ensure languages_spoken is an array
        if (userData.tour_guide.languages_spoken) {
          userData.tour_guide.languages_spoken = Array.isArray(userData.tour_guide.languages_spoken)
            ? userData.tour_guide.languages_spoken
            : typeof userData.tour_guide.languages_spoken === 'string'
              ? userData.tour_guide.languages_spoken.split(',').map(lang => lang.trim().toLowerCase())
              : [];
        }

        // Ensure specializations is an array
        if (userData.tour_guide.specializations) {
          userData.tour_guide.specializations = Array.isArray(userData.tour_guide.specializations)
            ? userData.tour_guide.specializations
            : typeof userData.tour_guide.specializations === 'string'
              ? userData.tour_guide.specializations.split(',').map(spec => spec.trim())
              : [];
        }
      }

      let response;
      
      // Check if userData contains files (images, documents)
      if (hasFiles(userData)) {
        // Use special form submission for files
        response = await authAPI.registerWithFiles(createFormDataWithArrays(userData));
      } else {
        // Regular JSON submission
        response = await authAPI.register(userData);
      }

      if (response.success) {
        // Save user info and automatically log them in
        storeAuthData(response.user, response.token);
        setUser(response.user);
        return { success: true, user: response.user };
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Helper: Create FormData with Arrays
   * Converts user data to FormData format for file uploads
   * This is needed when uploading images or documents
   */
  const createFormDataWithArrays = (userData) => {
    const formData = new FormData();

    // Add basic fields
    Object.keys(userData).forEach(key => {
      if (key !== userData.role) {
        formData.append(key, userData[key]);
      }
    });

    // Add role-specific data
    if (userData[userData.role]) {
      Object.entries(userData[userData.role]).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          // Convert arrays to JSON strings
          formData.append(`${userData.role}[${key}]`, JSON.stringify(value));
        } else if (value instanceof File) {
          formData.append(`${userData.role}[${key}]`, value);
        } else {
          formData.append(`${userData.role}[${key}]`, value);
        }
      });
    }

    return formData;
  };

  /**
   * Helper: Check for Files
   * Determines if the data contains any file uploads
   */
  const hasFiles = (data) => {
    return Object.values(data).some(value => {
      if (value instanceof File) return true;
      if (typeof value === 'object' && value !== null) {
        return Object.values(value).some(v => v instanceof File);
      }
      return false;
    });
  };

  /**
   * Logout Function
   * Logs out the current user
   * 
   * How to use:
   * const { logout } = useAuth();
   * await logout();
   */
  const logout = async () => {
    try {
      // Tell server to invalidate the session
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Always clear local data, even if server call fails
      clearAuthData();
      setUser(null);
    }
  };

  /**
   * Update User Data
   * Updates the current user's information
   * (useful after profile edits)
   */
  const updateUser = (userData) => {
    setUser(userData);
    storeAuthData(userData, localStorage.getItem('token'));
  };

  // Package all auth data and functions to share with app
  const value = {
    user,                         // Current user info (null if not logged in)
    loading,                      // True while checking auth status
    error,                        // Error message if something went wrong
    login,                        // Function to log in
    register,                     // Function to create account
    logout,                       // Function to log out
    updateUser,                   // Function to update user data
    isAuthenticated: !!user,      // True if user is logged in, false otherwise
  };

  // Provide auth data to all child components
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Display name for debugging tools
AuthProvider.displayName = 'AuthProvider';

/**
 * useAuth Hook
 * Custom hook to access authentication in any component
 * 
 * Usage Example:
 * function MyComponent() {
 *   const { user, login, logout, isAuthenticated } = useAuth();
 *   
 *   if (isAuthenticated) {
 *     return <div>Hello {user.name}!</div>;
 *   }
 *   return <div>Please log in</div>;
 * }
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthContext, AuthProvider };
export default AuthProvider;