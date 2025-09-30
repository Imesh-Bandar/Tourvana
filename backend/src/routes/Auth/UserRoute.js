/**
 * User authentication and profile routes
 * Handles all user-related API endpoints
 */

import express from 'express';
import {
    register,
    login,
    getCurrentUser,
    getUserById,
    forgotPassword,
    resetPassword,
    logout,
    editProfile
} from '../../controller/auth/auth.controller.js';
import {
    verifyEmail,
    resendVerificationEmail
} from '../../controller/auth/registerLogin.controller.js';
import {
    registerValidation,
    loginValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    editProfileValidation,
    validate
} from '../../utils/validator.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import { uploadMultiple, handleUploadError } from '../../middleware/upload.js';
import User from '../../models/Auth/User.Model.js';

const router = express.Router();

// ======== Authentication Routes ========

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */


router.post('/register', uploadMultiple, handleUploadError, registerValidation, validate, register);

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
 * @route GET /api/auth/user/:userId
 * @desc Get user details by ID (Admin only)
 * @access Private/Admin
 */
router.get('/user/:userId', verifyToken, getUserById);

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

// ======== Email Verification Routes ========

/**
 * @route GET /api/v1/auth/verify-email
 * @desc Verify user email with token
 * @access Public
 */
router.get('/verify-email', verifyEmail);

/**
 * @route POST /api/v1/auth/resend-verification
 * @desc Resend verification email
 * @access Public
 */
router.post('/resend-verification', resendVerificationEmail);

/**
 * @route GET /api/auth/admin/users
 * @desc Get all users (admin only)
 * @access Private/Admin
 */
// router.get('/users', verifyToken, getAllUsers);


export default router;
