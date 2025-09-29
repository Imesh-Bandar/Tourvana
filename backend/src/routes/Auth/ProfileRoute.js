import express from 'express';
import { uploadSingle, handleUploadError } from '../../utils/filupload.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import User from '../../models/Auth/User.Model.js';

const router = express.Router();

/**
 * @route POST /api/v1/auth/upload-profile-picture
 * @desc Upload profile picture for user
 * @access Private
 */
router.post('/upload-profile-picture', verifyToken, uploadSingle('profilePicture'), handleUploadError, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const userId = req.user.id;
    const profilePictureUrl = `/uploads/profile-pictures/${req.file.filename}`;

    // Update user profile picture
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profile_picture: profilePictureUrl },
      { new: true, select: '-password_hash' }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: {
        profile_picture: profilePictureUrl,
        user: updatedUser
      }
    });
  } catch (error) {
    console.error('Profile picture upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading profile picture',
      error: error.message
    });
  }
});

/**
 * @route PUT /api/v1/auth/profile
 * @desc Update user profile information
 * @access Private
 */
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    // Remove sensitive fields that shouldn't be updated directly
    delete updateData.password_hash;
    delete updateData.email;
    delete updateData.primary_role;
    delete updateData.verification_status;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, select: '-password_hash' }
    );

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
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

/**
 * @route GET /api/v1/auth/profile
 * @desc Get user profile information
 * @access Private
 */
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select('-password_hash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

export default router;