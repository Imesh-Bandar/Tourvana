import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import { getCurrentUser, getCurrentUserId, storeAuthData, clearAuthData } from '../utils/authUtils';

const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    const storedUser = getCurrentUser();

    if (storedUser) {
      try {
        // Try to get user from localStorage first for instant load
        setUser(storedUser);

        // Then verify with server
        const response = await authAPI.getCurrentUser();
        if (response.success) {
          const userData = response.user || response.data?.user;
          setUser(userData);
          storeAuthData(userData, localStorage.getItem('auth_token'));
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        clearAuthData();
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);

      if (response.success) {
        storeAuthData(response.user, response.token);
        setUser(response.user);
        return { success: true, user: response.user };
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      setError(null);

      // Format role-specific data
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
      if (hasFiles(userData)) {
        response = await authAPI.registerWithFiles(createFormDataWithArrays(userData));
      } else {
        response = await authAPI.register(userData);
      }

      if (response.success) {
        storeAuthData(response.user, response.token);
        setUser(response.user);
        return { success: true, user: response.user };
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Helper function to create FormData with proper array handling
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

  // Helper function to check for files
  const hasFiles = (data) => {
    return Object.values(data).some(value => {
      if (value instanceof File) return true;
      if (typeof value === 'object' && value !== null) {
        return Object.values(value).some(v => v instanceof File);
      }
      return false;
    });
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearAuthData();
      setUser(null);
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
    storeAuthData(userData, localStorage.getItem('token'));
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Add display name for better debugging and Fast Refresh compatibility
AuthProvider.displayName = 'AuthProvider';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthContext, AuthProvider };
export default AuthProvider;