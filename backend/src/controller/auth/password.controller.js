/**
 * Controller for password management
 * Handles password recovery and reset functionality
 */

import User from '../../models/Auth/User.Model.js';
import crypto from 'crypto';
import sendEmail from '../../mail/email.js';
import { resetPasswordTemplate } from '../../mail/mailTemplate.js';

/**
 * Process forgot password request and generate reset token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Generate reset token with 1-hour expiry
        const resetToken = crypto.randomBytes(32).toString('hex');
        user.reset_password_token = resetToken;
        user.reset_password_expires = Date.now() + 60 * 60 * 1000; // 1 hour

        await user.save();

        // Send password reset email with token
        try {
            const resetBase = process.env.FRONTEND_URL || 'http://localhost:5173';
            const resetUrl = `${resetBase}/reset-password/${resetToken}`;
            const tpl = resetPasswordTemplate(resetUrl, user.name);
            await sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
        } catch (mailErr) {
            console.error('Reset email send error:', mailErr.message);
        }

        res.status(200).json({
            success: true,
            message: 'Password reset email sent'
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing password reset request',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Reset password using token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        // Find user with valid non-expired token
        const user = await User.findOne({
            reset_password_token: token,
            reset_password_expires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }

        // Update password and clear reset tokens
        user.password_hash = password; // Will be hashed by pre-save hook
        user.reset_password_token = undefined;
        user.reset_password_expires = undefined;

        await user.save();

        // TODO: Send password changed confirmation email
        // await sendPasswordChangedEmail(user.email);

        res.status(200).json({
            success: true,
            message: 'Password reset successful'
        });

    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            message: 'Error resetting password',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};
