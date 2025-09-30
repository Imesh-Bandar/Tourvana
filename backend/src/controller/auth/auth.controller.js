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
 * @desc    Edit user profile
 * @route   PUT /api/v1/auth/profile
 * @access  Private
 */
export const editProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        // Get the current user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update basic fields
        if (req.body.name) user.name = req.body.name;
        if (req.body.contact_number) user.contact_number = req.body.contact_number;
        if (req.body.profile_picture) user.profile_picture = req.body.profile_picture;

        // Handle uploaded file if present
        if (req.file) {
            user.profile_picture = `/uploads/profile-pictures/${req.file.filename}`;
        }

        // Update role-specific data based on user's primary role
        const primaryRole = user.primary_role;

        // Parse role data if it's a JSON string (from FormData)
        let roleDataFromBody = req.body[primaryRole];
        if (typeof roleDataFromBody === 'string') {
            try {
                roleDataFromBody = JSON.parse(roleDataFromBody);
            } catch (e) {
                console.error('Error parsing role data:', e);
            }
        }

        if (primaryRole && roleDataFromBody) {
            const roleData = roleDataFromBody;

            // Ensure roles structure exists
            if (!user.roles) user.roles = {};
            if (!user.roles[primaryRole]) user.roles[primaryRole] = {};

            // Update role-specific fields based on role type
            switch (primaryRole) {
                case 'tourist':
                    if (roleData.nationality) user.roles.tourist.nationality = roleData.nationality;
                    if (roleData.preferred_language) user.roles.tourist.preferred_language = roleData.preferred_language;
                    if (roleData.interests) user.roles.tourist.interests = roleData.interests;
                    break;

                case 'tour_guide':
                    if (roleData.bio) user.roles.tour_guide.bio = roleData.bio;
                    if (roleData.experience_level) user.roles.tour_guide.experience_level = roleData.experience_level;
                    if (roleData.languages_spoken) user.roles.tour_guide.languages_spoken = roleData.languages_spoken;
                    if (roleData.license_number) user.roles.tour_guide.license_number = roleData.license_number;
                    if (roleData.specializations) user.roles.tour_guide.specializations = roleData.specializations;
                    if (roleData.hourly_rate !== undefined) user.roles.tour_guide.hourly_rate = roleData.hourly_rate;
                    break;

                case 'food_provider':
                    if (roleData.business_name) user.roles.food_provider.business_name = roleData.business_name;
                    if (roleData.description) user.roles.food_provider.description = roleData.description;
                    if (roleData.cuisine_type) user.roles.food_provider.cuisine_type = roleData.cuisine_type;
                    if (roleData.license_number) user.roles.food_provider.license_number = roleData.license_number;
                    if (roleData.delivery_areas) user.roles.food_provider.delivery_areas = roleData.delivery_areas;
                    break;

                case 'event_manager':
                    if (roleData.organization_name) user.roles.event_manager.organization_name = roleData.organization_name;
                    if (roleData.description) user.roles.event_manager.description = roleData.description;
                    if (roleData.license_number) user.roles.event_manager.license_number = roleData.license_number;
                    if (roleData.event_categories) user.roles.event_manager.event_categories = roleData.event_categories;
                    break;

                case 'hotel_manager':
                    if (roleData.hotel_name) user.roles.hotel_manager.hotel_name = roleData.hotel_name;
                    if (roleData.description) user.roles.hotel_manager.description = roleData.description;
                    if (roleData.license_number) user.roles.hotel_manager.license_number = roleData.license_number;
                    if (roleData.facilities) user.roles.hotel_manager.facilities = roleData.facilities;
                    break;
            }
        }

        // Save the updated user
        await user.save();

        // Return updated user data
        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                contact_number: user.contact_number,
                profile_picture: user.profile_picture,
                role: user.primary_role,
                roles: user.roles
            }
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