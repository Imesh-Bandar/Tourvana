// ========================================
// IMPORTS SECTION
// ========================================

import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import { getCurrentUser, getCurrentUserId, storeAuthData, clearAuthData } from '../utils/authUtils';

// ========================================
// CONTEXT CREATION
// ========================================

/**
 * Authentication Context
 * Provides authentication state and methods throughout the application
 */
const AuthContext = createContext(null);

/**
 * ========================================
 * AUTH PROVIDER COMPONENT
 * ========================================
 * 
 * This component provides authentication state and methods to all child components.
 * It manages user login, registration, logout, and authentication status.
 * 
 * State Management:
 * - user: Current authenticated user data
 * - loading: Authentication process loading state
 * - error: Authentication error messages
 */
const AuthProvider = ({ children }) => {
  // ========================================
  // STATE DECLARATIONS
  // ========================================
  
  const [user, setUser] = useState(null);           // Current authenticated user
  const [loading, setLoading] = useState(true);     // Loading state for auth operations
  const [error, setError] = useState(null);         // Error state for auth operations

  // ========================================
  // EFFECTS AND LIFECYCLE
  // ========================================
  
  /**
   * Check authentication status on component mount
   * Verifies if user is already logged in from localStorage
   */
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // ========================================
  // AUTHENTICATION FUNCTIONS
  // ========================================
  
  /**
   * Check Authentication Status
   * 
   * This function checks if a user is already authenticated by:
   * 1. Checking localStorage for stored user data
   * 2. Verifying the stored data with the server
   * 3. Updating the user state accordingly
   * 
   * @returns {void}
   */
  const checkAuthStatus = async () => {
    const storedUser = getCurrentUser();
    
    if (storedUser) {
      try {
        // Set user immediately from localStorage for instant UI update
        setUser(storedUser);
        
        // Verify with server to ensure token is still valid
        const response = await authAPI.getCurrentUser();
        if (response.success) {
          const userData = response.user || response.data?.user;
          setUser(userData);
          storeAuthData(userData, localStorage.getItem('auth_token'));
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        // Clear invalid auth data
        clearAuthData();
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  /**
   * User Login Function
   * 
   * Authenticates a user with email/password credentials
   * 
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User email
   * @param {string} credentials.password - User password
   * @returns {Object} Login result with success status and user data
   * @throws {Error} If login fails
   */
  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);
      
      if (response.success) {
        // Store authentication data in localStorage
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
   * User Registration Function
   * 
   * Registers a new user with the provided data. Handles both regular registration
   * and registration with file uploads (for verification documents).
   * 
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User's full name
   * @param {string} userData.email - User's email address
   * @param {string} userData.password - User's password
   * @param {string} userData.role - User's role (tourist, tour_guide, etc.)
   * @param {Object} userData[role] - Role-specific data
   * @returns {Object} Registration result with success status and user data
   * @throws {Error} If registration fails
   */
  const register = async (userData) => {
    try {
      setError(null);
      
      // Check if there are any files in the userData for file upload handling
      const hasFiles = Object.values(userData).some(value => {
        if (typeof value === 'object' && value !== null) {
          return Object.values(value).some(subValue => 
            subValue instanceof File || (Array.isArray(subValue) && subValue.some(item => item instanceof File))
          );
        }
        return false;
      });

      let response;
      if (hasFiles) {
        // Create FormData for file uploads (verification documents, etc.)
        const formData = new FormData();
        
        // Add basic user fields
        const basicFields = ['name', 'email', 'password', 'role', 'contact_number'];
        basicFields.forEach(field => {
          if (userData[field]) {
            formData.append(field, userData[field]);
          }
        });

        // Add role-specific data and files
        if (userData[userData.role]) {
          const roleData = userData[userData.role];
          Object.keys(roleData).forEach(key => {
            if (key === 'verification_documents' && Array.isArray(roleData[key])) {
              // Handle file uploads for verification documents
              roleData[key].forEach(file => {
                formData.append('verification_documents', file);
              });
            } else if (Array.isArray(roleData[key])) {
              // Handle arrays (like specializations, languages)
              formData.append(`${userData.role}[${key}]`, JSON.stringify(roleData[key]));
            } else {
              // Handle regular fields
              formData.append(`${userData.role}[${key}]`, roleData[key]);
            }
          });
        }

        response = await authAPI.registerWithFiles(formData);
      } else {
        // Regular registration without files
        response = await authAPI.register(userData);
      }
      
      if (response.success) {
        // Store authentication data and update user state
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
   * User Logout Function
   * 
   * Logs out the current user by clearing authentication data
   * and notifying the server (if possible).
   * 
   * @returns {void}
   */
  const logout = async () => {
    try {
      // Attempt to notify server of logout
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Always clear local authentication data
      clearAuthData();
      setUser(null);
    }
  };

  /**
   * Update User Data Function
   * 
   * Updates the current user's data in state and localStorage
   * 
   * @param {Object} userData - Updated user data
   * @returns {void}
   */
  const updateUser = (userData) => {
    setUser(userData);
    storeAuthData(userData, localStorage.getItem('token'));
  };

  // ========================================
  // CONTEXT VALUE AND PROVIDER
  // ========================================
  
  /**
   * Context value object containing all authentication state and methods
   */
  const value = {
    user,                    // Current authenticated user
    loading,                 // Loading state for auth operations
    error,                   // Error state for auth operations
    login,                   // Login function
    register,                // Registration function
    logout,                  // Logout function
    updateUser,              // Update user data function
    isAuthenticated: !!user, // Boolean indicating if user is authenticated
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Add display name for better debugging and Fast Refresh compatibility
AuthProvider.displayName = 'AuthProvider';

// ========================================
// CUSTOM HOOKS
// ========================================

/**
 * useAuth Hook
 * 
 * Custom hook to access authentication context
 * Must be used within an AuthProvider
 * 
 * @returns {Object} Authentication context value
 * @throws {Error} If used outside of AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ========================================
// EXPORTS
// ========================================

export { AuthContext, AuthProvider };
export default AuthProvider;