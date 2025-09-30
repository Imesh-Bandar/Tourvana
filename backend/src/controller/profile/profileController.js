/**
 * Profile management controller
 * Handles profile updates for all user types with image uploads
 */

import User from '../../models/Auth/User.Model.js';
import { deleteFile, getFileUrl } from '../../middleware/upload.js';
import path from 'path';

/**
 * Update user profile with image upload support
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        // Use primary_role field from the User model
        const userRole = req.user.primary_role;
        
        // Get the current user
        const currentUser = await User.findById(userId);
        if (!currentUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const updateData = { ...req.body };
        
        // Handle profile picture upload
        if (req.files && req.files.profile_picture) {
            const profilePicture = req.files.profile_picture[0];
            
            // Delete old profile picture if exists
            if (currentUser.profile_picture) {
                deleteFile(currentUser.profile_picture);
            }
            
            updateData.profile_picture = profilePicture.path;
        } else if (req.file) {
            // Single file upload
            if (currentUser.profile_picture) {
                deleteFile(currentUser.profile_picture);
            }
            updateData.profile_picture = req.file.path;
        }

        // Handle role-specific updates
        if (updateData.roleData) {
            const roleData = JSON.parse(updateData.roleData);
            
            // Initialize roles object if it doesn't exist
            if (!updateData.roles) {
                updateData.roles = currentUser.roles || {};
            } else {
                updateData.roles = { ...currentUser.roles };
            }
            
            // Update role-specific data based on user's primary role
            switch (userRole) {
                case 'tourist':
                    updateData.roles.tourist = {
                        ...currentUser.roles?.tourist,
                        ...roleData
                    };
                    break;
                    
                case 'tour_guide':
                    updateData.roles.tour_guide = {
                        ...currentUser.roles?.tour_guide,
                        ...roleData
                    };
                    
                    // Handle verification documents for tour guides
                    if (req.files && req.files.verification_documents) {
                        const documents = req.files.verification_documents.map(file => file.path);
                        
                        // Delete old documents if replacing
                        if (currentUser.roles?.tour_guide?.verification_documents) {
                            currentUser.roles.tour_guide.verification_documents.forEach(doc => {
                                deleteFile(doc);
                            });
                        }
                        
                        updateData.roles.tour_guide.verification_documents = documents;
                    }
                    break;
                    
                case 'food_provider':
                    updateData.roles.food_provider = {
                        ...currentUser.roles?.food_provider,
                        ...roleData
                    };
                    break;
                    
                case 'event_manager':
                    updateData.roles.event_manager = {
                        ...currentUser.roles?.event_manager,
                        ...roleData
                    };
                    break;
                    
                case 'hotel_manager':
                    updateData.roles.hotel_manager = {
                        ...currentUser.roles?.hotel_manager,
                        ...roleData
                    };
                    break;
            }
            
            // Remove the temporary roleData field
            delete updateData.roleData;
        }

        // Update contact number field mapping
        if (updateData.phone) {
            updateData.contact_number = updateData.phone;
            delete updateData.phone;
        }

        // Prevent updating sensitive fields
        delete updateData.password_hash;
        delete updateData.email;
        delete updateData.primary_role;
        delete updateData.verification_status;
        delete updateData.is_active;

        // Update the user
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'Failed to update user'
            });
        }

        // Format response with file URLs
        const responseUser = {
            id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            contact_number: updatedUser.contact_number,
            profile_picture: updatedUser.profile_picture ? getFileUrl(updatedUser.profile_picture) : '',
            role: updatedUser.primary_role,
            verification_status: updatedUser.verification_status,
            roles: updatedUser.roles
        };

        // Convert document paths to URLs for tour guides
        if (responseUser.roles?.tour_guide?.verification_documents) {
            responseUser.roles.tour_guide.verification_documents = 
                responseUser.roles.tour_guide.verification_documents.map(doc => getFileUrl(doc));
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: responseUser
        });

    } catch (error) {
        console.error('Update profile error:', error);
        
        // Clean up uploaded files on error
        if (req.files) {
            Object.values(req.files).flat().forEach(file => {
                deleteFile(file.path);
            });
        } else if (req.file) {
            deleteFile(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: 'Server error while updating profile',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
        });
    }
};

/**
 * Get user profile with formatted image URLs
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Format response with file URLs
        const responseUser = {
            id: user._id,
            name: user.name,
            email: user.email,
            contact_number: user.contact_number,
            profile_picture: user.profile_picture ? getFileUrl(user.profile_picture) : '',
            role: user.primary_role,
            verification_status: user.verification_status,
            is_active: user.is_active,
            created_at: user.createdAt || user.created_at,
            last_login: user.last_login,
            roles: user.roles
        };

        // Convert document paths to URLs for tour guides
        if (responseUser.roles?.tour_guide?.verification_documents) {
            responseUser.roles.tour_guide.verification_documents = 
                responseUser.roles.tour_guide.verification_documents.map(doc => getFileUrl(doc));
        }

        res.status(200).json({
            success: true,
            data: responseUser
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching profile',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Upload profile picture only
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
            deleteFile(req.file.path);
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Delete old profile picture if exists
        if (user.profile_picture) {
            deleteFile(user.profile_picture);
        }

        // Update user with new profile picture
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { profile_picture: req.file.path },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: 'Profile picture updated successfully',
            data: {
                profile_picture: getFileUrl(updatedUser.profile_picture)
            }
        });

    } catch (error) {
        console.error('Upload profile picture error:', error);
        
        // Clean up uploaded file on error
        if (req.file) {
            deleteFile(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: 'Server error while uploading profile picture',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Upload failed'
        });
    }
};

export default {
    updateProfile,
    getProfile,
    uploadProfilePicture
};