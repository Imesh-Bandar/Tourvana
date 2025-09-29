/**
 * User authentication and profile routes
 * Handles all user-related API endpoints
 */

import express from 'express';
import {
    register,
    login,
    getCurrentUser,
    forgotPassword,
    resetPassword,
    logout,
    editProfile
} from '../../controller/auth/auth.controller.js';
import User from '../../models/Auth/User.Model.js';
import {
    registerValidation,
    loginValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    editProfileValidation,
    validate
} from '../../utils/validator.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';


const router = express.Router();

// ======== Authentication Routes ========

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */


router.post('/register', registerValidation, validate, register);

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and get token
 * @access Public
 */
router.post('/login', loginValidation, validate, login);

/**
 * @route GET /api/auth/me
 * @desc Get current user's profile
 * @access Private
 */
router.get('/me', verifyToken, getCurrentUser);

/**
 * @route GET /api/auth/debug
 * @desc Debug route to check user schema
 * @access Private
 */
router.get('/debug', verifyToken, async (req, res) => {
    try {
        // Get the raw user document from the database
        const user = await User.findById(req.user._id);

        // Return structured info about the user object and its fields
        res.json({
            success: true,
            debug_info: {
                user_id: user._id.toString(),
                schema_fields: Object.keys(user._doc),
                has_primary_role_field: !!user.primary_role,
                primary_role_value: user.primary_role,
                role_field_type: typeof user.primary_role,
                roles_data: user.roles ? Object.keys(user.roles) : null
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Debug route error',
            error: error.message
        });
    }
});

/**
 * @route POST /api/auth/logout
 * @desc Log out user and clear cookie
 * @access Public
 */
router.post('/logout', logout);

/**
 * @route PUT /api/auth/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/edit/profile', verifyToken, editProfileValidation, validate, editProfile);

// ======== Password Management Routes ========

/**
 * @route POST /api/auth/forgot-password
 * @desc Request password reset email
 * @access Public
 */
router.post('/forgot-password', forgotPasswordValidation, validate, forgotPassword);

/**
 * @route POST /api/auth/reset-password/:token
 * @desc Reset password with token
 * @access Public
 */
router.post('/reset-password/:token', resetPasswordValidation, validate, resetPassword);

/**
 * @route GET /api/auth/verify-email/:token
 * @desc Verify email using token
 * @access Public
 */
router.get('/verify-email/:token', async (req, res) => {
    try {
        const { token } = req.params;
        if (!token) return res.status(400).json({ success: false, message: 'Token required' });

        const user = await User.findOne({
            email_verification_token: token,
            email_verification_expires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        }

        user.email_verification_token = undefined;
        user.email_verification_expires = undefined;
        user.verification_status = 'verified';
        await user.save();

        return res.status(200).json({ success: true, message: 'Email verified successfully' });
    } catch (error) {
        console.error('Email verification error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
});

/**
 * @route GET /api/auth/admin/users
 * @desc Get all users (admin only)
 * @access Private/Admin
 */
// router.get('/users', verifyToken, getAllUsers);


export default router;
