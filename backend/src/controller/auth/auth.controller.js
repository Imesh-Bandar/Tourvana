/**
 * Main authentication  
 * Acts as an aggregator for specialized auth-related controllers
 */

// Import specialized controller functions
import { register, login, logout } from './registerLogin.controller.js';
import { getCurrentUser } from './user.controller.js';
import { forgotPassword, resetPassword } from './password.controller.js';
import User from '../../models/Auth/User.Model.js';
import { deleteOldProfilePicture } from '../../utils/fileupload.js';
import fs from 'fs';
import path from 'path';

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
 * @desc    Upload user profile picture
 * @route   POST /api/v1/auth/upload-profile-picture
 * @access  Private
 */
export const uploadProfilePicture = async (req, res) => {
    try {
        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const userId = req.user._id;

        // Get the user to check for old profile picture
        const user = await User.findById(userId);
        
        // Delete old profile picture if it exists
        if (user.profile_picture) {
            const oldPicturePath = user.profile_picture.replace(/^\//, '');
            if (fs.existsSync(oldPicturePath)) {
                deleteOldProfilePicture(oldPicturePath);
            }
        }

        // Update user with new profile picture path
        const profilePictureUrl = `/${req.file.path.replace(/\\/g, '/')}`;
        
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { profile_picture: profilePictureUrl },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Profile picture uploaded successfully',
            data: {
                url: profilePictureUrl,
                user: updatedUser
            }
        });

    } catch (error) {
        console.error('Upload profile picture error:', error);
        
        // Delete uploaded file if there was an error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        
        res.status(500).json({
            success: false,
            message: 'Server error while uploading profile picture',
            error: error.message
        });
    }
};