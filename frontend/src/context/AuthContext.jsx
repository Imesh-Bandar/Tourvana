// import React, { createContext, useState, useContext, useEffect } from 'react';
// import { authAPI } from '../services/api';
// import { getCurrentUser, getCurrentUserId, storeAuthData, clearAuthData } from '../utils/authUtils';

// const AuthContext = createContext(null);

// const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // Check if user is already logged in on mount
//   useEffect(() => {
//     checkAuthStatus();
//   }, []);

//   const checkAuthStatus = async () => {
//     const storedUser = getCurrentUser();

//     if (storedUser) {
//       try {
//         // Try to get user from localStorage first for instant load
//         setUser(storedUser);

//         // Then verify with server
//         const response = await authAPI.getCurrentUser();
//         if (response.success) {
//           const userData = response.user || response.data?.user;
//           setUser(userData);
//           storeAuthData(userData, localStorage.getItem('auth_token'));
//         }
//       } catch (err) {
//         console.error('Auth check failed:', err);
//         clearAuthData();
//         setUser(null);
//       }
//     } else {
//       setUser(null);
//     }
//     setLoading(false);
//   };

//   const login = async (credentials) => {
//     try {
//       setError(null);
//       const response = await authAPI.login(credentials);

//       if (response.success) {
//         storeAuthData(response.user, response.token);
//         setUser(response.user);
//         return { success: true, user: response.user };
//       }
//     } catch (err) {
//       setError(err.message);
//       throw err;
//     }
//   };

//   const register = async (userData) => {
//     try {
//       setError(null);

//       // Format role-specific data
//       if (userData.role === 'tour_guide' && userData.tour_guide) {
//         // Ensure languages_spoken is an array
//         if (userData.tour_guide.languages_spoken) {
//           userData.tour_guide.languages_spoken = Array.isArray(userData.tour_guide.languages_spoken)
//             ? userData.tour_guide.languages_spoken
//             : typeof userData.tour_guide.languages_spoken === 'string'
//               ? userData.tour_guide.languages_spoken.split(',').map(lang => lang.trim().toLowerCase())
//               : [];
//         }

//         // Ensure specializations is an array
//         if (userData.tour_guide.specializations) {
//           userData.tour_guide.specializations = Array.isArray(userData.tour_guide.specializations)
//             ? userData.tour_guide.specializations
//             : typeof userData.tour_guide.specializations === 'string'
//               ? userData.tour_guide.specializations.split(',').map(spec => spec.trim())
//               : [];
//         }
//       }

//       let response;
//       if (hasFiles(userData)) {
//         response = await authAPI.registerWithFiles(createFormDataWithArrays(userData));
//       } else {
//         response = await authAPI.register(userData);
//       }

//       if (response.success) {
//         storeAuthData(response.user, response.token);
//         setUser(response.user);
//         return { success: true, user: response.user };
//       }
//     } catch (err) {
//       setError(err.message);
//       throw err;
//     }
//   };

//   // Helper function to create FormData with proper array handling
//   const createFormDataWithArrays = (userData) => {
//     const formData = new FormData();

//     // Add basic fields
//     Object.keys(userData).forEach(key => {
//       if (key !== userData.role) {
//         formData.append(key, userData[key]);
//       }
//     });

//     // Add role-specific data
//     if (userData[userData.role]) {
//       Object.entries(userData[userData.role]).forEach(([key, value]) => {
//         if (Array.isArray(value)) {
//           // Convert arrays to JSON strings
//           formData.append(`${userData.role}[${key}]`, JSON.stringify(value));
//         } else if (value instanceof File) {
//           formData.append(`${userData.role}[${key}]`, value);
//         } else {
//           formData.append(`${userData.role}[${key}]`, value);
//         }
//       });
//     }

//     return formData;
//   };

//   // Helper function to check for files
//   const hasFiles = (data) => {
//     return Object.values(data).some(value => {
//       if (value instanceof File) return true;
//       if (typeof value === 'object' && value !== null) {
//         return Object.values(value).some(v => v instanceof File);
//       }
//       return false;
//     });
//   };

//   const logout = async () => {
//     try {
//       await authAPI.logout();
//     } catch (err) {
//       console.error('Logout error:', err);
//     } finally {
//       clearAuthData();
//       setUser(null);
//     }
//   };

//   const updateUser = (userData) => {
//     setUser(userData);
//     storeAuthData(userData, localStorage.getItem('token'));
//   };

//   const value = {
//     user,
//     loading,
//     error,
//     login,
//     register,
//     logout,
//     updateUser,
//     isAuthenticated: !!user,
//   };

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// };

// // Add display name for better debugging and Fast Refresh compatibility
// AuthProvider.displayName = 'AuthProvider';

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };

// export { AuthContext, AuthProvider };
// export default AuthProvider;




import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import { getCurrentUser, getCurrentUserId, storeAuthData, clearAuthData } from '../utils/authUtils';

// ============================================
// CONTEXT CREATION
// ============================================

/**
 * AuthContext provides authentication state and methods throughout the app
 * Contains user data, loading state, and authentication functions
 */
const AuthContext = createContext(null);

// ============================================
// AUTH PROVIDER COMPONENT
// ============================================

const AuthProvider = ({ children }) => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [user, setUser] = useState(null);           // Current authenticated user
  const [loading, setLoading] = useState(true);     // Loading state for auth check
  const [error, setError] = useState(null);         // Authentication errors

  // ============================================
  // INITIALIZATION - Check Auth on Mount
  // ============================================

  useEffect(() => {
    checkAuthStatus();
  }, []);

  /**
   * Checks if user is already authenticated on app load
   * - First loads user from localStorage for instant UI update
   * - Then verifies token validity with server
   * - Clears data if verification fails
   */
  const checkAuthStatus = async () => {
    const storedUser = getCurrentUser();

    if (storedUser) {
      try {
        // Set user immediately from localStorage for faster load
        setUser(storedUser);

        // Verify token is still valid with backend
        const response = await authAPI.getCurrentUser();
        if (response.success) {
          const userData = response.user || response.data?.user;
          setUser(userData);
          storeAuthData(userData, localStorage.getItem('auth_token'));
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        // Token invalid or expired - clear auth data
        clearAuthData();
        setUser(null);
      }
    } else {
      setUser(null);
    }
    
    setLoading(false);
  };

  // ============================================
  // LOGIN FUNCTION
  // ============================================

  /**
   * Authenticates user with credentials
   * @param {Object} credentials - User login credentials (email, password)
   * @returns {Object} Success status and user data
   */
  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);

      if (response.success) {
        // Store auth data in localStorage and update state
        storeAuthData(response.user, response.token);
        setUser(response.user);
        return { success: true, user: response.user };
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // ============================================
  // REGISTRATION FUNCTION
  // ============================================

  /**
   * Registers a new user with role-specific data
   * Handles both regular data and file uploads (e.g., profile pictures)
   * @param {Object} userData - User registration data including role-specific fields
   * @returns {Object} Success status and user data
   */
  const register = async (userData) => {
    try {
      setError(null);

      // Format role-specific data for tour guides
      if (userData.role === 'tour_guide' && userData.tour_guide) {
        // Normalize languages_spoken to array format
        if (userData.tour_guide.languages_spoken) {
          userData.tour_guide.languages_spoken = Array.isArray(userData.tour_guide.languages_spoken)
            ? userData.tour_guide.languages_spoken
            : typeof userData.tour_guide.languages_spoken === 'string'
              ? userData.tour_guide.languages_spoken.split(',').map(lang => lang.trim().toLowerCase())
              : [];
        }

        // Normalize specializations to array format
        if (userData.tour_guide.specializations) {
          userData.tour_guide.specializations = Array.isArray(userData.tour_guide.specializations)
            ? userData.tour_guide.specializations
            : typeof userData.tour_guide.specializations === 'string'
              ? userData.tour_guide.specializations.split(',').map(spec => spec.trim())
              : [];
        }
      }

      // Choose API method based on whether files are included
      let response;
      if (hasFiles(userData)) {
        // Use FormData for file uploads
        response = await authAPI.registerWithFiles(createFormDataWithArrays(userData));
      } else {
        // Use regular JSON for data-only registration
        response = await authAPI.register(userData);
      }

      if (response.success) {
        // Store auth data and update state
        storeAuthData(response.user, response.token);
        setUser(response.user);
        return { success: true, user: response.user };
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  /**
   * Creates FormData object with proper handling of arrays and files
   * Converts arrays to JSON strings for backend processing
   * @param {Object} userData - User data to convert to FormData
   * @returns {FormData} Formatted FormData object
   */
  const createFormDataWithArrays = (userData) => {
    const formData = new FormData();

    // Add basic user fields (excluding nested role object)
    Object.keys(userData).forEach(key => {
      if (key !== userData.role) {
        formData.append(key, userData[key]);
      }
    });

    // Add role-specific nested data
    if (userData[userData.role]) {
      Object.entries(userData[userData.role]).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          // Serialize arrays as JSON strings
          formData.append(`${userData.role}[${key}]`, JSON.stringify(value));
        } else if (value instanceof File) {
          // Add file directly
          formData.append(`${userData.role}[${key}]`, value);
        } else {
          // Add primitive values
          formData.append(`${userData.role}[${key}]`, value);
        }
      });
    }

    return formData;
  };

  /**
   * Checks if userData contains any File objects
   * Used to determine whether to use FormData or JSON
   * @param {Object} data - Data object to check
   * @returns {boolean} True if files are present
   */
  const hasFiles = (data) => {
    return Object.values(data).some(value => {
      if (value instanceof File) return true;
      // Check nested objects for files
      if (typeof value === 'object' && value !== null) {
        return Object.values(value).some(v => v instanceof File);
      }
      return false;
    });
  };

  // ============================================
  // LOGOUT FUNCTION
  // ============================================

  /**
   * Logs out the current user
   * Calls backend logout endpoint and clears local auth data
   */
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Always clear local data, even if API call fails
      clearAuthData();
      setUser(null);
    }
  };

  // ============================================
  // USER UPDATE FUNCTION
  // ============================================

  /**
   * Updates user data in state and localStorage
   * Used when user profile is updated from other components
   * @param {Object} userData - Updated user data
   */
  const updateUser = (userData) => {
    setUser(userData);
    storeAuthData(userData, localStorage.getItem('token'));
  };

  // ============================================
  // CONTEXT VALUE
  // ============================================

  const value = {
    user,                                  // Current user object
    loading,                               // Auth check loading state
    error,                                 // Authentication error messages
    login,                                 // Login function
    register,                              // Register function
    logout,                                // Logout function
    updateUser,                            // Update user data function
    isAuthenticated: !!user,               // Boolean auth status
  };

  // ============================================
  // PROVIDER RENDER
  // ============================================

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Display name for better debugging and React DevTools
AuthProvider.displayName = 'AuthProvider';

// ============================================
// CUSTOM HOOK
// ============================================

/**
 * Custom hook to access auth context
 * Must be used within AuthProvider component tree
 * @returns {Object} Auth context value
 * @throws {Error} If used outside AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ============================================
// EXPORTS
// ============================================

export { AuthContext, AuthProvider };
export default AuthProvider;