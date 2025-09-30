/**
 * User Management Routes
 * Handles admin operations on users
 */

import express from 'express';
import {
    getAllUsers,
    getUserRoleCount,
    getPendingVerifications,
    verifyServiceProvider,
    approveProvider
} from '../../controller/user/user.controller.js';
import { generateUserReport } from '../../controller/admin/reportController.js';
import { verifyToken, isAdmin } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route GET /api/v1/users
 * @desc Get all users with their roles (admin only)
 * @access Private/Admin
 */
router.get('/', verifyToken, isAdmin, getAllUsers);

/**
 * @route GET /api/v1/users/statistics
 * @desc Get user statistics including role counts (admin only)
 * @access Private/Admin
 */
router.get('/statistics', verifyToken, isAdmin, async (req, res) => {
    try {
        const User = (await import('../../models/Auth/User.Model.js')).default;
        
        // Get role counts
        const roleCounts = await User.aggregate([
            {
                $group: {
                    _id: "$primary_role",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Format role counts
        const formattedRoleCounts = {};
        roleCounts.forEach(role => {
            formattedRoleCounts[role._id] = role.count;
        });

        // Get total users
        const totalUsers = await User.countDocuments();

        // Get active users (logged in within last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const activeUsers = await User.countDocuments({
            last_login: { $gte: thirtyDaysAgo }
        });

        // Get pending verifications
        const pendingVerifications = await User.countDocuments({
            verification_status: 'pending'
        });

        // Get verified users
        const verifiedUsers = await User.countDocuments({
            verification_status: 'verified'
        });

        res.status(200).json({
            success: true,
            data: {
                total_users: totalUsers,
                active_users: activeUsers,
                pending_verifications: pendingVerifications,
                verified_users: verifiedUsers,
                role_counts: formattedRoleCounts
            }
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics',
            error: error.message
        });
    }
});

/**
 * @route GET /api/v1/users/role-count
 * @desc Get count of users by their roles (admin only)
 * @access Private/Admin
 */
router.get('/role-count', verifyToken, isAdmin, getUserRoleCount);

/**
 * @route GET /api/v1/users/pending-verification/:providerType
 * @desc Get service providers pending verification
 * @access Private/Admin
 * @query {boolean} full - If true, returns complete user data including role details
 */
router.get('/pending-verification/:providerType', verifyToken, isAdmin, getPendingVerifications);

/**
 * @route GET /api/v1/users/pending-verification
 * @desc Get all service providers pending verification
 * @access Private/Admin
 * @query {boolean} full - If true, returns complete user data including role details
 */
router.get('/pending-verification', verifyToken, isAdmin, (req, res) => {
    req.params.providerType = 'all';
    return getPendingVerifications(req, res);
});

/**
 * @route PUT /api/v1/users/verify/:providerType
 * @desc Verify a service provider (tour guide, food provider, hotel manager, event manager)
 * @access Private/Admin
 */
router.put('/verify/:providerType', verifyToken, isAdmin, verifyServiceProvider);

/**
 * @route PUT /api/v1/users/approve/:providerId
 * @desc Approve a specific service provider by ID
 * @access Private/Admin
 */
router.put('/approve/:providerId', verifyToken, isAdmin, approveProvider);

/**
 * @route PUT /api/v1/users/approve-bulk
 * @desc Approve multiple service providers at once
 * @access Private/Admin
 */
router.put('/approve-bulk', verifyToken, isAdmin, (req, res) => {
    if (!req.body.providerIds || !Array.isArray(req.body.providerIds)) {
        return res.status(400).json({
            success: false,
            message: "Please provide an array of provider IDs to approve"
        });
    }

    // Process each provider ID with the same approval handler
    const processResults = [];
    const errors = [];

    const processPromises = req.body.providerIds.map(async (providerId) => {
        try {
            req.params.providerId = providerId;
            // Clone the request body for each provider
            const reqClone = {
                ...req,
                params: { providerId },
                body: { ...req.body, providerId }
            };

            // Use a response mock to capture the result
            const resCapture = {
                status: function (code) {
                    this.statusCode = code;
                    return this;
                },
                json: function (data) {
                    this.data = data;
                    return this;
                }
            };

            await approveProvider(reqClone, resCapture);

            if (resCapture.statusCode === 200) {
                processResults.push({
                    providerId,
                    success: true,
                    message: resCapture.data.message
                });
            } else {
                errors.push({
                    providerId,
                    success: false,
                    message: resCapture.data.message
                });
            }
        } catch (error) {
            errors.push({
                providerId,
                success: false,
                message: error.message
            });
        }
    });

    // Wait for all approvals to complete
    Promise.all(processPromises)
        .then(() => {
            return res.status(200).json({
                success: true,
                processedCount: processResults.length,
                errorCount: errors.length,
                successful: processResults,
                failed: errors
            });
        })
        .catch((error) => {
            return res.status(500).json({
                success: false,
                message: "Error processing bulk approvals",
                error: error.message
            });
        });
});

/**
 * @route POST /api/v1/users/generate-report
 * @desc Generate and send user statistics report
 * @access Private/Admin
 */
router.post('/generate-report', verifyToken, isAdmin, generateUserReport);

export default router;
