/**
 * Main authentication  
 * Acts as an aggregator for specialized auth-related controllers
 */

// Import specialized controller functions
import { register, login, logout } from './registerLogin.controller.js';
import { getCurrentUser } from './user.controller.js';
import { forgotPassword, resetPassword } from './password.controller.js';

// Re-export all auth-related controller functions
export {
    // User registration and authentication
    register,
    login,
    logout,

    // User profile management
    getCurrentUser,

    // Password recovery
    forgotPassword,
    resetPassword
};