/**
 * Controller for user profile management
 * Handles fetching and updating user data
 */

import User from '../../models/Auth/User.Model.js';

/**
 * Get current authenticated user's profile
 * @param {Object} req - Express request object with user from auth middleware
 * @param {Object} res - Express response object
 */
export const getCurrentUser = async (req, res) => {
    try {
        // First get user ID from token
        const userId = req.user._id;

        // Explicitly fetch the user with all fields from database
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get the primary role of the user directly from database
        const primaryRole = user.primary_role;

        console.log(`User ${user.name} (${userId}) has role:`, primaryRole);

        // Import getFileUrl function for profile picture URLs
        const getFileUrl = (filePath) => {
            if (!filePath) return '';
            const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8085}`;
            return `${baseUrl}/${filePath.replace(/\\/g, '/')}`;
        };

        // Prepare the comprehensive response with basic user info
        const formattedUser = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: primaryRole, // Explicitly include the role from DB
            contact_number: user.contact_number,
            profile_picture: user.profile_picture ? getFileUrl(user.profile_picture) : '',
            last_login: user.last_login,
            is_active: user.is_active,
            verification_status: user.verification_status,
            created_at: user.createdAt || user.created_at
        };

        // Add role information at the top level for clarity and easy access
        formattedUser.role_info = {
            name: primaryRole,
            display_name: getRoleDisplayName(primaryRole),
            description: getRoleDescription(primaryRole)
        };

        // Add role-specific data based on the user's primary role
        // Use consistent 'roles' structure for all user types
        if (primaryRole && user.roles) {
            formattedUser.roles = {};
            
            switch (primaryRole) {
                case 'tourist':
                    if (user.roles.tourist) {
                        formattedUser.roles.tourist = {
                            nationality: user.roles.tourist.nationality,
                            preferred_language: user.roles.tourist.preferred_language,
                            interests: user.roles.tourist.interests,
                            registration_date: user.roles.tourist.registration_date
                        };
                    }
                    break;

                case 'tour_guide':
                    if (user.roles.tour_guide) {
                        formattedUser.roles.tour_guide = {
                            experience_level: user.roles.tour_guide.experience_level,
                            bio: user.roles.tour_guide.bio,
                            languages_spoken: user.roles.tour_guide.languages_spoken,
                            license_number: user.roles.tour_guide.license_number,
                            specializations: user.roles.tour_guide.specializations,
                            hourly_rate: user.roles.tour_guide.hourly_rate,
                            approval_status: user.roles.tour_guide.approval_status,
                            verification_documents: user.roles.tour_guide.verification_documents 
                                ? user.roles.tour_guide.verification_documents.map(doc => getFileUrl(doc))
                                : []
                        };
                    }
                    break;

                case 'food_provider':
                    if (user.roles.food_provider) {
                        formattedUser.roles.food_provider = {
                            business_name: user.roles.food_provider.business_name,
                            description: user.roles.food_provider.description,
                            cuisine_type: user.roles.food_provider.cuisine_type,
                            license_number: user.roles.food_provider.license_number,
                            delivery_areas: user.roles.food_provider.delivery_areas,
                            approval_status: user.roles.food_provider.approval_status
                        };
                    }
                    break;

                case 'event_manager':
                    if (user.roles.event_manager) {
                        formattedUser.roles.event_manager = {
                            organization_name: user.roles.event_manager.organization_name,
                            description: user.roles.event_manager.description,
                            license_number: user.roles.event_manager.license_number,
                            event_categories: user.roles.event_manager.event_categories,
                            approval_status: user.roles.event_manager.approval_status
                        };
                    }
                    break;

                case 'hotel_manager':
                    if (user.roles.hotel_manager) {
                        formattedUser.roles.hotel_manager = {
                            hotel_name: user.roles.hotel_manager.hotel_name,
                            description: user.roles.hotel_manager.description,
                            license_number: user.roles.hotel_manager.license_number,
                            facilities: user.roles.hotel_manager.facilities,
                            approval_status: user.roles.hotel_manager.approval_status
                        };
                    }
                    break;

                case 'admin':
                    if (user.roles.admin) {
                        formattedUser.roles.admin = {
                            admin_level: user.roles.admin.admin_level,
                            assigned_at: user.roles.admin.assigned_at
                        };
                    }
                    break;
            }
        }

        // Log the response being sent (for debugging)
        console.log('Sending user response with role:', formattedUser.role);

        res.status(200).json({
            success: true,
            user: formattedUser
        });

    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({
            success: false,
            message: 'Error retrieving user profile',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Get human-readable display name for a role
 * @param {String} role - Role identifier
 * @returns {String} Display name for the role
 */
function getRoleDisplayName(role) {
    const displayNames = {
        tourist: 'Tourist',
        tour_guide: 'Tour Guide',
        food_provider: 'Food Provider',
        event_manager: 'Event Manager',
        hotel_manager: 'Hotel Manager',
        admin: 'Administrator'
    };

    return displayNames[role] || role.charAt(0).toUpperCase() + role.slice(1).replace('_', ' ');
}

/**
 * Get description for a role
 * @param {String} role - Role identifier
 * @returns {String} Description of the role
 */
function getRoleDescription(role) {
    const descriptions = {
        tourist: 'A traveler using the platform to find tours and experiences',
        tour_guide: 'A professional guide providing tours and experiences',
        food_provider: 'A business offering food services to tourists',
        event_manager: 'A professional organizing events for tourists',
        hotel_manager: 'A professional managing hotel accommodations',
        admin: 'Platform administrator with full access'
    };

    return descriptions[role] || 'User of the Tourvana platform';
}

/**
 * Get user details by ID (Admin only)
 * @param {Object} req - Express request object with userId in params
 * @param {Object} res - Express response object
 */
export const getUserById = async (req, res) => {
    try {
        const { userId } = req.params;

        // Fetch the user with all fields from database
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get the primary role of the user
        const primaryRole = user.primary_role;

        // Prepare comprehensive user details
        const userDetails = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: primaryRole,
            contact_number: user.contact_number,
            profile_picture: user.profile_picture || '',
            last_login: user.last_login,
            is_active: user.is_active,
            verification_status: user.verification_status,
            created_at: user.createdAt || user.created_at,
            updated_at: user.updatedAt
        };

        // Add role information
        userDetails.role_info = {
            name: primaryRole,
            display_name: getRoleDisplayName(primaryRole),
            description: getRoleDescription(primaryRole)
        };

        // Add complete role-specific data with approval status
        if (primaryRole && user.roles) {
            userDetails.roles = {};
            
            switch (primaryRole) {
                case 'tourist':
                    if (user.roles.tourist) {
                        userDetails.roles.tourist = {
                            nationality: user.roles.tourist.nationality,
                            preferred_language: user.roles.tourist.preferred_language,
                            interests: user.roles.tourist.interests || [],
                            registration_date: user.roles.tourist.registration_date
                        };
                    }
                    break;

                case 'tour_guide':
                    if (user.roles.tour_guide) {
                        userDetails.roles.tour_guide = {
                            experience_level: user.roles.tour_guide.experience_level,
                            bio: user.roles.tour_guide.bio,
                            languages_spoken: user.roles.tour_guide.languages_spoken || [],
                            license_number: user.roles.tour_guide.license_number,
                            verification_documents: user.roles.tour_guide.verification_documents || [],
                            specializations: user.roles.tour_guide.specializations || [],
                            hourly_rate: user.roles.tour_guide.hourly_rate,
                            approval_status: user.roles.tour_guide.approval_status,
                            approval_date: user.roles.tour_guide.approval_date,
                            approved_by: user.roles.tour_guide.approved_by,
                            rejection_reason: user.roles.tour_guide.rejection_reason,
                            approval_comments: user.roles.tour_guide.approval_comments
                        };
                    }
                    break;

                case 'food_provider':
                    if (user.roles.food_provider) {
                        userDetails.roles.food_provider = {
                            business_name: user.roles.food_provider.business_name,
                            description: user.roles.food_provider.description,
                            cuisine_type: user.roles.food_provider.cuisine_type || [],
                            license_number: user.roles.food_provider.license_number,
                            delivery_areas: user.roles.food_provider.delivery_areas || [],
                            approval_status: user.roles.food_provider.approval_status,
                            approval_date: user.roles.food_provider.approval_date,
                            approved_by: user.roles.food_provider.approved_by,
                            rejection_reason: user.roles.food_provider.rejection_reason,
                            approval_comments: user.roles.food_provider.approval_comments
                        };
                    }
                    break;

                case 'event_manager':
                    if (user.roles.event_manager) {
                        userDetails.roles.event_manager = {
                            organization_name: user.roles.event_manager.organization_name,
                            description: user.roles.event_manager.description,
                            license_number: user.roles.event_manager.license_number,
                            event_categories: user.roles.event_manager.event_categories || [],
                            approval_status: user.roles.event_manager.approval_status,
                            approval_date: user.roles.event_manager.approval_date,
                            approved_by: user.roles.event_manager.approved_by,
                            rejection_reason: user.roles.event_manager.rejection_reason,
                            approval_comments: user.roles.event_manager.approval_comments
                        };
                    }
                    break;

                case 'hotel_manager':
                    if (user.roles.hotel_manager) {
                        userDetails.roles.hotel_manager = {
                            hotel_name: user.roles.hotel_manager.hotel_name,
                            description: user.roles.hotel_manager.description,
                            license_number: user.roles.hotel_manager.license_number,
                            facilities: user.roles.hotel_manager.facilities || [],
                            approval_status: user.roles.hotel_manager.approval_status,
                            approval_date: user.roles.hotel_manager.approval_date,
                            approved_by: user.roles.hotel_manager.approved_by,
                            rejection_reason: user.roles.hotel_manager.rejection_reason,
                            approval_comments: user.roles.hotel_manager.approval_comments
                        };
                    }
                    break;

                case 'admin':
                    if (user.roles.admin) {
                        userDetails.roles.admin = {
                            admin_level: user.roles.admin.admin_level,
                            assigned_at: user.roles.admin.assigned_at
                        };
                    }
                    break;
            }
        }

        res.status(200).json({
            success: true,
            data: userDetails
        });

    } catch (error) {
        console.error('Get user by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Error retrieving user details',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

