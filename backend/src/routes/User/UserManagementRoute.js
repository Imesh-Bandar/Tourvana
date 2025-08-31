/**
 * User Management Routes
 * Handles admin operations on users
 */

import express from 'express';
import { getAllUsers, getUserRoleCount } from '../../controller/user/user.controller.js';
import { verifyToken, isAdmin } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route GET /api/v1/users
 * @desc Get all users with their roles (admin only)
 * @access Private/Admin
 */
router.get('/', verifyToken, isAdmin, getAllUsers);

/**
 * @route GET /api/v1/users/role-count
 * @desc Get count of users by their roles (admin only)
 * @access Private/Admin - Restricted to administrators only
 */
router.get('/role-count', verifyToken, isAdmin, getUserRoleCount);

/**
 * Future user management endpoints will be added here:
 * - Update user
 * - Delete user
 * - Change user role
 * - Ban/unban user
 */

export default router;
