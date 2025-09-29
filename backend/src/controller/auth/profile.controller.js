import User from '../../models/Auth/User.Model.js';
import { getFileUrl, deleteFile } from '../../utils/imageUpload.js';

/**
 * Get user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const user = await User.findById(userId).select('-password_hash');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Format response
    const userProfile = {
      _id: user._id,
      name: user.name,
      email: user.email,
      contact_number: user.contact_number,
      profile_picture: user.profile_picture,
      primary_role: user.primary_role,
      verification_status: user.verification_status,
      is_active: user.is_active,
      created_at: user.created_at,
      last_login: user.last_login,
      roles: user.roles
    };

    return res.status(200).json({
      success: true,
      data: userProfile
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching profile',
      error: error.message
    });
  }
};

/**
 * Update user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updates = req.body;
    
    // Fields that can be updated
    const allowedUpdates = [
      'name', 
      'contact_number', 
      'profile_picture'
    ];
    
    // Filter out non-allowed fields
    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key) && updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    });

    // If profile picture is uploaded via file
    if (req.file) {
      const user = await User.findById(userId);
      
      // Delete old profile picture if exists
      if (user.profile_picture) {
        await deleteFile(user.profile_picture);
      }
      
      // Set new profile picture URL
      filteredUpdates.profile_picture = process.env.USE_CLOUDINARY === 'true' 
        ? req.file.path 
        : getFileUrl(req.file.filename);
    }

    if (Object.keys(filteredUpdates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      });
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: filteredUpdates },
      { new: true, runValidators: true }
    ).select('-password_hash');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        contact_number: updatedUser.contact_number,
        profile_picture: updatedUser.profile_picture,
        primary_role: updatedUser.primary_role,
        verification_status: updatedUser.verification_status
      }
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating profile',
      error: error.message
    });
  }
};

/**
 * Update role-specific profile information
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateRoleProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { roleData } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userRole = user.primary_role;
    
    // Validate role-specific fields based on user's primary role
    let allowedFields = [];
    switch (userRole) {
      case 'tourist':
        allowedFields = ['nationality', 'preferred_language', 'interests'];
        break;
      case 'tour_guide':
        allowedFields = ['experience_level', 'bio', 'languages_spoken', 'specializations', 'hourly_rate'];
        break;
      case 'food_provider':
        allowedFields = ['business_name', 'description', 'cuisine_type', 'delivery_areas'];
        break;
      case 'event_manager':
        allowedFields = ['organization_name', 'description', 'event_categories'];
        break;
      case 'hotel_manager':
        allowedFields = ['hotel_name', 'description', 'facilities'];
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid user role for profile update'
        });
    }

    // Filter role data
    const filteredRoleData = {};
    Object.keys(roleData).forEach(key => {
      if (allowedFields.includes(key) && roleData[key] !== undefined) {
        filteredRoleData[key] = roleData[key];
      }
    });

    if (Object.keys(filteredRoleData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid role-specific fields to update'
      });
    }

    // Ensure roles structure exists
    if (!user.roles) {
      user.roles = {};
    }
    if (!user.roles[userRole]) {
      user.roles[userRole] = {};
    }

    // Update role-specific data
    Object.keys(filteredRoleData).forEach(key => {
      user.roles[userRole][key] = filteredRoleData[key];
    });

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Role profile updated successfully',
      data: {
        role: userRole,
        roleData: user.roles[userRole]
      }
    });
  } catch (error) {
    console.error('Error updating role profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating role profile',
      error: error.message
    });
  }
};

/**
 * Upload profile picture
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const uploadProfilePicture = async (req, res) => {
  try {
    const userId = req.user._id;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete old profile picture if exists
    if (user.profile_picture) {
      await deleteFile(user.profile_picture);
    }

    // Update user with new profile picture
    const profilePictureUrl = process.env.USE_CLOUDINARY === 'true' 
      ? req.file.path 
      : getFileUrl(req.file.filename);

    user.profile_picture = profilePictureUrl;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: {
        profile_picture: profilePictureUrl
      }
    });
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while uploading profile picture',
      error: error.message
    });
  }
};