/**
 * useAuth Hook - Authentication Management
 * 
 * This hook handles all authentication-related operations including:
 * - User login/logout
 * - Registration
 * - Current user data management
 * - Authentication state
 * 
 * HOW TO ADD NEW AUTH FUNCTIONS:
 * 1. Add the function inside the hook
 * 2. Use try-catch for error handling
 * 3. Set loading states appropriately
 * 4. Return the function in the return object
 * 5. Update JSDoc comments
 */

import { useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

/**
 * Custom hook for authentication management
 * @returns {Object} Authentication state and functions
 */
export const useAuth = () => {
  // State management for authentication
  const [user, setUser] = useState(null); // Current authenticated user data
  const [loading, setLoading] = useState(true); // Loading state for auth operations
  const [error, setError] = useState(null); // Error state for auth operations
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Authentication status

  /**
   * Clear any existing errors
   * Used before starting new operations
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Login function
   * @param {Object} credentials - Email and password
   * @returns {Promise<boolean>} Success status
   */
  const login = useCallback(async (credentials) => {
    try {
      // Clear any previous errors
      clearError();
      // Set loading state to true
      setLoading(true);
      
      // Call the login API
      const response = await authAPI.login(credentials);
      
      if (response.success) {
        // Store the token in localStorage
        localStorage.setItem('token', response.token);
        
        // Set user data in state
        setUser(response.user);
        setIsAuthenticated(true);
        
        // Return success
        return true;
      } else {
        // Handle API error response
        throw new Error(response.message || 'Login failed');
      }
    } catch (err) {
      // Set error state
      setError(err.message);
      setIsAuthenticated(false);
      return false;
    } finally {
      // Always set loading to false when done
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Register function
   * @param {Object} userData - User registration data
   * @returns {Promise<boolean>} Success status
   */
  const register = useCallback(async (userData) => {
    try {
      clearError();
      setLoading(true);
      
      // Call the registration API
      const response = await authAPI.register(userData);
      
      if (response.success) {
        // Optionally auto-login after registration
        // Or just return success and let user login manually
        return true;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Logout function
   * Clears user data and token
   */
  const logout = useCallback(async () => {
    try {
      setLoading(true);
      
      // Call logout API (optional - for server-side token invalidation)
      await authAPI.logout();
    } catch (err) {
      // Even if API call fails, we still want to logout locally
      console.error('Logout API error:', err);
    } finally {
      // Clear local storage
      localStorage.removeItem('token');
      
      // Clear user state
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  }, []);

  /**
   * Get current user data
   * Fetches fresh user data from the server
   */
  const getCurrentUser = useCallback(async () => {
    try {
      setLoading(true);
      clearError();
      
      // Call the get current user API
      const response = await authAPI.getCurrentUser();
      
      if (response.success) {
        // Update user state with fresh data
        setUser(response.user);
        setIsAuthenticated(true);
        return response.user;
      } else {
        throw new Error(response.message || 'Failed to get user data');
      }
    } catch (err) {
      setError(err.message);
      // If getting user fails, user might not be authenticated
      setIsAuthenticated(false);
      setUser(null);
      // Clear invalid token
      localStorage.removeItem('token');
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise<boolean>} Success status
   */
  const updateProfile = useCallback(async (profileData) => {
    try {
      setLoading(true);
      clearError();
      
      // Call the update profile API
      const response = await authAPI.updateProfile(profileData);
      
      if (response.success) {
        // Update local user state with new data
        setUser(response.data);
        return true;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Check authentication status on component mount
   * This runs once when the hook is first used
   */
  useEffect(() => {
    const checkAuthStatus = async () => {
      // Check if there's a token in localStorage
      const token = localStorage.getItem('token');
      
      if (token) {
        // If token exists, try to get current user data
        await getCurrentUser();
      } else {
        // No token found, user is not authenticated
        setIsAuthenticated(false);
        setLoading(false);
      }
    };

    // Run the auth check
    checkAuthStatus();
  }, [getCurrentUser]);

  // Return all the state and functions for use in components
  return {
    // State
    user,              // Current user data
    loading,           // Loading state
    error,             // Error state
    isAuthenticated,   // Authentication status
    
    // Functions
    login,             // Login function
    register,          // Registration function
    logout,            // Logout function
    getCurrentUser,    // Get current user data
    updateProfile,     // Update profile function
    clearError,        // Clear error function
  };
};

/**
 * HOW TO USE THIS HOOK IN A COMPONENT:
 * 
 * import { useAuth } from '../hooks/useAuth';
 * 
 * function LoginComponent() {
 *   const { login, loading, error, clearError } = useAuth();
 *   
 *   const handleLogin = async (formData) => {
 *     const success = await login(formData);
 *     if (success) {
 *       // Redirect or show success message
 *     }
 *   };
 *   
 *   return (
 *     <div>
 *       {error && <div className="error">{error}</div>}
 *       {loading ? 'Loading...' : 'Ready'}
 *       <button onClick={() => handleLogin({email: 'test@test.com', password: '123456'})}>
 *         Login
 *       </button>
 *     </div>
 *   );
 * }
 * 
 * HOW TO ADD A NEW FUNCTION (e.g., forgotPassword):
 * 
 * 1. Add the function inside useAuth:
 *    const forgotPassword = useCallback(async (email) => {
 *      try {
 *        clearError();
 *        setLoading(true);
 *        const response = await authAPI.forgotPassword(email);
 *        if (response.success) {
 *          return true;
 *        } else {
 *          throw new Error(response.message);
 *        }
 *      } catch (err) {
 *        setError(err.message);
 *        return false;
 *      } finally {
 *        setLoading(false);
 *      }
 *    }, [clearError]);
 * 
 * 2. Add it to the return object:
 *    return {
 *      // ... existing returns
 *      forgotPassword,  // Add new function here
 *    };
 * 
 * 3. Use it in components:
 *    const { forgotPassword } = useAuth();
 *    const handleForgotPassword = async (email) => {
 *      const success = await forgotPassword(email);
 *      if (success) {
 *        alert('Password reset email sent!');
 *      }
 *    };
 */

export default useAuth;