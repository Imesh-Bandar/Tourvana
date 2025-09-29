/**
 * Authentication Context
 * Provides authentication state and methods throughout the application
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Initialize auth state on mount
    useEffect(() => {
        initializeAuth();
    }, []);

    const initializeAuth = async () => {
        try {
            setLoading(true);
            
            // Check if user data exists in localStorage
            const storedUser = authService.getStoredUser();
            const storedToken = authService.getStoredToken();

            if (storedUser && storedToken) {
                // Verify token is still valid by fetching current user
                try {
                    const response = await authService.getCurrentUser();
                    
                    if (response.success) {
                        // Handle both response structures: response.data.user and response.user
                        const userData = response.data?.user || response.user || storedUser;
                        setUser(userData);
                        setIsAuthenticated(true);
                    } else {
                        // Token is invalid, clear stored data
                        clearAuthState();
                    }
                } catch (error) {
                    console.error('Token validation failed:', error);
                    clearAuthState();
                }
            } else {
                clearAuthState();
            }
        } catch (error) {
            console.error('Auth initialization error:', error);
            clearAuthState();
        } finally {
            setLoading(false);
        }
    };

    const clearAuthState = () => {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
    };

    const login = async (credentials) => {
        try {
            setLoading(true);
            const response = await authService.login(credentials);
            
            if (response.success) {
                // Handle both response structures: response.data.user and response.user
                const userData = response.data?.user || response.user;
                
                if (userData) {
                    setUser(userData);
                    setIsAuthenticated(true);
                    return response;
                } else {
                    throw new Error('User data not found in response');
                }
            } else {
                throw new Error(response.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const register = async (userData) => {
        try {
            setLoading(true);
            const response = await authService.register(userData);
            
            if (response.success) {
                // Handle both response structures: response.data.user and response.user
                const userData = response.data?.user || response.user;
                if (userData) {
                    setUser(userData);
                    setIsAuthenticated(true);
                    return response;
                } else {
                    throw new Error('User data not found in response');
                }
            } else {
                throw new Error(response.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            setLoading(true);
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            clearAuthState();
            setLoading(false);
        }
    };

    const forgotPassword = async (email) => {
        try {
            const response = await authService.forgotPassword(email);
            return response;
        } catch (error) {
            console.error('Forgot password error:', error);
            throw error;
        }
    };

    const resetPassword = async (token, password, confirmPassword) => {
        try {
            const response = await authService.resetPassword(token, password, confirmPassword);
            return response;
        } catch (error) {
            console.error('Reset password error:', error);
            throw error;
        }
    };

    const editProfile = async (profileData) => {
        try {
            setLoading(true);
            const response = await authService.editProfile(profileData);
            
            if (response.success) {
                // Handle both response structures: response.data and response.data.user
                const userData = response.data?.user || response.data;
                if (userData) {
                    setUser(userData);
                    return response;
                } else {
                    throw new Error('User data not found in response');
                }
            } else {
                throw new Error(response.message || 'Profile update failed');
            }
        } catch (error) {
            console.error('Edit profile error:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const isAdmin = () => {
        return user && user.role === 'admin';
    };

    const hasRole = (role) => {
        return user && user.role === role;
    };

    const editProfile = async (profileData) => {
        try {
            setLoading(true);
            const response = await authService.editProfile(profileData);
            
            if (response.success) {
                setUser(response.data);
                return response;
            } else {
                throw new Error(response.message || 'Profile update failed');
            }
        } catch (error) {
            console.error('Edit profile error:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const refreshUser = async () => {
        try {
            const response = await authService.getCurrentUser();
            if (response.success) {
                setUser(response.data.user || response.data);
                return response;
            }
        } catch (error) {
            console.error('Refresh user error:', error);
            // If refresh fails, user might need to re-login
            clearAuthState();
        }
    };

    const value = {
        // State
        user,
        loading,
        isAuthenticated,
        
        // Methods
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        editProfile,
        
        // Utility methods
        isAdmin,
        hasRole,
        refreshUser,
        
        // Re-initialize auth (useful for token refresh)
        initializeAuth
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;