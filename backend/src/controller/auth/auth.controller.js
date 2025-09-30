/**
 * Main authentication  
 * Acts as an aggregator for specialized auth-related controllers
 */

// Import specialized controller functions
import { register, login, logout } from './registerLogin.controller.js';
import { getCurrentUser, getUserById } from './user.controller.js';
import { forgotPassword, resetPassword } from './password.controller.js';
import User from '../../models/Auth/User.Model.js';

// Re-export all auth-related controller functions
export {
    // User registration and authentication
    register,
    login,
    logout,

    // User profile management
    getCurrentUser,
    getUserById,

    // Password recovery
    forgotPassword,
    resetPassword
    // Removed editProfile from here since it's defined below
};

/**
 * @desc    Edit user profile (Legacy - use profile routes instead)
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
export const editProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        // Fields that are allowed to be updated
        const allowedUpdates = {
            name: req.body.name,
            contact_number: req.body.phone || req.body.contact_number,
            profile_picture: req.body.profile_picture
        };

        // Handle role-specific updates
        if (req.body.roleData) {
            const currentUser = await User.findById(userId);
            const roleData = typeof req.body.roleData === 'string' 
                ? JSON.parse(req.body.roleData) 
                : req.body.roleData;
            
            const userRole = currentUser.primary_role;
            
            // Initialize roles if not exists
            allowedUpdates.roles = currentUser.roles || {};
            
            // Update role-specific data
            switch (userRole) {
                case 'tourist':
                    allowedUpdates.roles.tourist = {
                        ...currentUser.roles?.tourist,
                        ...roleData
                    };
                    break;
                case 'tour_guide':
                    allowedUpdates.roles.tour_guide = {
                        ...currentUser.roles?.tour_guide,
                        ...roleData
                    };
                    break;
                case 'food_provider':
                    allowedUpdates.roles.food_provider = {
                        ...currentUser.roles?.food_provider,
                        ...roleData
                    };
                    break;
                case 'event_manager':
                    allowedUpdates.roles.event_manager = {
                        ...currentUser.roles?.event_manager,
                        ...roleData
                    };
                    break;
                case 'hotel_manager':
                    allowedUpdates.roles.hotel_manager = {
                        ...currentUser.roles?.hotel_manager,
                        ...roleData
                    };
                    break;
            }
        }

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
        ).select('-password_hash');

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