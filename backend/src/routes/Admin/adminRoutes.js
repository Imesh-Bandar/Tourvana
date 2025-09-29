/**
 * Admin routes for user management
 * Handles admin operations on users
 */

import express from 'express';
import {
  getAllUsers,
  getUserRoleCount,
  getPendingVerifications,
  verifyServiceProvider,
  approveProvider,
  getUserDetails,
  getUserBookings
} from '../../controller/admin/admin.controller.js';
import { verifyToken, isAdmin } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// User statistics
router.get('/role-count', verifyToken, isAdmin, getUserRoleCount);

// User management
router.get('/all', verifyToken, isAdmin, getAllUsers);
router.get('/details/:user_id', verifyToken, isAdmin, getUserDetails);
router.get('/:user_id/bookings', verifyToken, isAdmin, getUserBookings);

// Pending verifications
router.get('/pending-verification', verifyToken, isAdmin, (req, res) => {
  req.params.provider_type = 'all';
  return getPendingVerifications(req, res);
});
router.get('/pending-verification/:provider_type', verifyToken, isAdmin, getPendingVerifications);

// Verification and approval
router.put('/verify/:provider_type', verifyToken, isAdmin, verifyServiceProvider);
router.put('/approve/:provider_id', verifyToken, isAdmin, approveProvider);

export default router;