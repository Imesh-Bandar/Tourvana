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
      
      // Check if there are any files in the userData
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
        // Create FormData for file uploads
        const formData = new FormData();
        
        // Add basic fields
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
              // Handle file uploads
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