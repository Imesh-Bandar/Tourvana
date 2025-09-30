/**
 * Admin management routes
 * Handles admin dashboard, user management, and reporting
 */

import express from 'express';
import {
    getDashboardStats,
    getAllUsers,
    getUserDetails,
    updateUserStatus,
    updateProviderStatus,
    generateUserReport
} from '../../controller/admin/adminController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// Middleware to check admin role
// Supports both `primary_role` (preferred) and legacy `role` property added to the user object.
const requireAdmin = (req, res, next) => {
    // Prefer the primary_role field from the user document; fall back to role field if present
    const userRole = req.user?.primary_role || req.user?.role;

    if (userRole !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }

    next();
};

/**
 * @route GET /api/v1/admin/dashboard/stats
 * @desc Get dashboard statistics including role counts and user counts
 * @access Private/Admin
 */
router.get('/dashboard/stats', verifyToken, requireAdmin, getDashboardStats);

/**
 * @route GET /api/v1/admin/users
 * @desc Get all users with pagination and filtering
 * @access Private/Admin
 */
router.get('/users', verifyToken, requireAdmin, getAllUsers);

/**
 * @route GET /api/v1/admin/users/:userId
 * @desc Get user details by ID
 * @access Private/Admin
 */
router.get('/users/:userId', verifyToken, requireAdmin, getUserDetails);

/**
 * @route PUT /api/v1/admin/users/:userId/status
 * @desc Update user active status
 * @access Private/Admin
 */
router.put('/users/:userId/status', verifyToken, requireAdmin, updateUserStatus);

/**
 * @route PUT /api/v1/admin/users/:userId/provider-status
 * @desc Approve or reject provider applications
 * @access Private/Admin
 */
router.put('/users/:userId/provider-status', verifyToken, requireAdmin, updateProviderStatus);

/**
 * @route GET /api/v1/admin/reports/users
 * @desc Generate user reports with filtering options
 * @access Private/Admin
 */
router.get('/reports/users', verifyToken, requireAdmin, generateUserReport);

export default router;