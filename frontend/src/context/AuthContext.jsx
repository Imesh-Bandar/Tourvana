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
                        const userData = response.data || response.user || storedUser;
                        setUser(userData);
                        setIsAuthenticated(true);
                        // Update stored user with latest data including profile picture
                        localStorage.setItem('user', JSON.stringify(userData));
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
                setUser(response.user);
                setIsAuthenticated(true);
                return response;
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
                setUser(response.user);
                setIsAuthenticated(true);
                return response;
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

    const isAdmin = () => {
        return user && user.role === 'admin';
    };

    const hasRole = (role) => {
        return user && user.role === role;
    };

    const updateProfile = async (profileData) => {
        try {
            const response = await authService.updateProfile(profileData);
            if (response.success) {
                setUser(response.data);
                localStorage.setItem('user', JSON.stringify(response.data));
                return response;
            }
            throw new Error(response.message || 'Failed to update profile');
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    };

    const refreshUserData = async () => {
        try {
            const response = await authService.getCurrentUser();
            if (response.success) {
                const userData = response.data || response.user;
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                return userData;
            }
        } catch (error) {
            console.error('Refresh user data error:', error);
            throw error;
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
        updateProfile,
        refreshUserData,
        
        // Utility methods
        isAdmin,
        hasRole,
        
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