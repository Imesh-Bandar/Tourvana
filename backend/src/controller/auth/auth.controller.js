/**
 * Main authentication  
 * Acts as an aggregator for specialized auth-related controllers
 */

// Import specialized controller functions
import { register, login, logout } from './registerLogin.controller.js';
import { getCurrentUser } from './user.controller.js';
import { forgotPassword, resetPassword } from './password.controller.js';
import User from '../../models/Auth/User.Model.js';
import crypto from 'crypto';
import { sendVerificationEmail, sendWelcomeEmail } from '../../mail/email.js';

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
    // Removed editProfile from here since it's defined below
};

/**
 * @desc    Edit user profile
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
export const editProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        // Fields that are allowed to be updated
        const allowedUpdates = {
            name: req.body.name,
            phone: req.body.phone,
            address: req.body.address,
            profile_picture: req.body.profile_picture
        };

        // Remove undefined fields
        const updates = Object.entries(allowedUpdates)
            .reduce((acc, [key, value]) => {
                if (value !== undefined) {
                    acc[key] = value;
                }
                return acc;
            }, {});

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields to update'
            });
        }

        // Update the user
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedUser
        });

    } catch (error) {
        console.error('Edit profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating profile',
            error: error.message
        });
    }
};

/**
 * @desc    Verify user email with token
 * @route   GET /api/v1/auth/verify-email/:token
 * @access  Public
 */
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        // Find user with valid non-expired verification token
        const user = await User.findOne({
            email_verification_token: token,
            email_verification_expires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification token'
            });
        }

        // Update user verification status
        user.verification_status = 'verified';
        user.email_verification_token = undefined;
        user.email_verification_expires = undefined;

        await user.save();

        // Send welcome email after verification
        try {
            await sendWelcomeEmail(user.email, user.name, user.primary_role);
            console.log('Welcome email sent after verification');
        } catch (emailError) {
            console.error('Failed to send welcome email after verification:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Email verified successfully'
        });

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Error verifying email',
            error: error.message
        });
    }
};

/**
 * @desc    Resend email verification
 * @route   POST /api/v1/auth/resend-verification
 * @access  Private
 */
export const resendVerificationEmail = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.verification_status === 'verified') {
            return res.status(400).json({
                success: false,
                message: 'Email is already verified'
            });
        }

        // Generate new verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');
        user.email_verification_token = verificationToken;
        user.email_verification_expires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

        await user.save();

        // Send verification email
        try {
            await sendVerificationEmail(user.email, user.name, verificationToken);
            console.log('Verification email resent successfully');
        } catch (emailError) {
            console.error('Failed to resend verification email:', emailError);
            return res.status(500).json({
                success: false,
                message: 'Failed to send verification email'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Verification email sent successfully'
        });

    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Error resending verification email',
            error: error.message
        });
    }
};