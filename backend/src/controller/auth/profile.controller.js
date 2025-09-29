/**
 * Profile management controller
 * Handles user profile updates including image uploads
 */

import User from '../../models/Auth/User.Model.js';
import fs from 'fs';
import path from 'path';

/**
 * Update user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updates = req.body;
    
    // Fields that cannot be updated through this endpoint
    const restrictedFields = ['email', 'password_hash', 'primary_role', 'verification_status', 'is_active', 'roles', '_id'];
    
    // Remove restricted fields
    restrictedFields.forEach(field => {
      delete updates[field];
    });

    // Handle profile picture upload if present
    if (req.file) {
      // Get the old profile picture path to delete it later
      const user = await User.findById(userId);
      const oldPicturePath = user.profile_picture;
      
      // Set the new profile picture URL
      updates.profile_picture = `/uploads/profiles/${req.file.filename}`;
      
      // Delete old profile picture if it exists and is not a URL
      if (oldPicturePath && !oldPicturePath.startsWith('http') && oldPicturePath.startsWith('/uploads/')) {
        const fullPath = path.join(process.cwd(), 'backend', oldPicturePath.replace(/^\//, ''));
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }
    }

    // Update user profile
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prepare response
    const userResponse = {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.primary_role,
      contact_number: updatedUser.contact_number,
      profile_picture: updatedUser.profile_picture,
      address: updatedUser.address
    };

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: userResponse
    });

  } catch (error) {
    console.error('Update profile error:', error);
    
    // Clean up uploaded file if update fails
    if (req.file) {
      const filePath = path.join(process.cwd(), 'backend', 'uploads', 'profiles', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Update role-specific information
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateRoleInfo = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const role = user.primary_role;
    const roleData = req.body;

    // Handle document uploads for service providers
    let documentUrls = [];
    if (req.files && req.files.length > 0) {
      documentUrls = req.files.map(file => `/uploads/documents/${file.filename}`);
    }

    // Update role-specific data based on primary role
    switch (role) {
      case 'tourist':
        user.roles.tourist = {
          ...user.roles.tourist.toObject(),
          ...roleData
        };
        break;

      case 'tour_guide':
        user.roles.tour_guide = {
          ...user.roles.tour_guide.toObject(),
          ...roleData
        };
        if (documentUrls.length > 0) {
          user.roles.tour_guide.verification_documents = [
            ...(user.roles.tour_guide.verification_documents || []),
            ...documentUrls
          ];
        }
        break;

      case 'food_provider':
        user.roles.food_provider = {
          ...user.roles.food_provider.toObject(),
          ...roleData
        };
        break;

      case 'event_manager':
        user.roles.event_manager = {
          ...user.roles.event_manager.toObject(),
          ...roleData
        };
        break;

      case 'hotel_manager':
        user.roles.hotel_manager = {
          ...user.roles.hotel_manager.toObject(),
          ...roleData
        };
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid role for update'
        });
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Role information updated successfully',
      data: user.roles[role]
    });

  } catch (error) {
    console.error('Update role info error:', error);
    
    // Clean up uploaded files if update fails
    if (req.files) {
      req.files.forEach(file => {
        const filePath = path.join(process.cwd(), 'backend', 'uploads', 'documents', file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update role information',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Delete user profile picture
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deleteProfilePicture = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete the file if it exists locally
    if (user.profile_picture && !user.profile_picture.startsWith('http') && user.profile_picture.startsWith('/uploads/')) {
      const fullPath = path.join(process.cwd(), 'backend', user.profile_picture.replace(/^\//, ''));
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }

    // Update user profile picture to empty
    user.profile_picture = '';
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile picture deleted successfully'
    });

  } catch (error) {
    console.error('Delete profile picture error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete profile picture',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};