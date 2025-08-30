//user controller

import User from '../../models/Auth/User.Model.js';

/**
 * Get all users with their roles - Admin only
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getAllUsers = async (req, res) => {
    try {
        // Note: We already verified admin access with isAdmin middleware

        // Get all users with roles information
        const users = await User.find({},
            'name email primary_role verification_status last_login created_at profile_picture is_active roles');

        // Format the response to make roles more accessible
        const formattedUsers = users.map(user => {
            const userObj = user.toObject();

            // Extract role-specific data based on primary_role
            const roleSpecificData = userObj.primary_role && userObj.roles ?
                userObj.roles[userObj.primary_role] || {} : {};

            return {
                _id: userObj._id,
                name: userObj.name,
                email: userObj.email,
                primary_role: userObj.primary_role,
                verification_status: userObj.verification_status,
                last_login: userObj.last_login,
                created_at: userObj.created_at,
                profile_picture: userObj.profile_picture,
                is_active: userObj.is_active,
                role_details: roleSpecificData,
                // Include all roles the user has
                all_roles: userObj.roles ? Object.keys(userObj.roles).filter(role =>
                    userObj.roles[role] && Object.keys(userObj.roles[role]).length > 0
                ) : []
            };
        });

        return res.status(200).json({
            success: true,
            count: formattedUsers.length,
            data: formattedUsers
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error while fetching users',
            error: error.message
        });
    }
};

/**
 * Get count of users by their roles
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserRoleCount = async (req, res) => {
    try {
        // Aggregate users by primary_role and count them
        const roleCounts = await User.aggregate([
            {
                $group: {
                    _id: "$primary_role",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Format the result into a more readable object
        const formattedResult = roleCounts.reduce((acc, role) => {
            acc[role._id] = role.count;
            return acc;
        }, {});

        // Add total count
        const totalUsers = await User.countDocuments();
        formattedResult.total = totalUsers;

        return res.status(200).json({
            success: true,
            data: formattedResult
        });
    } catch (error) {
        console.error('Error fetching user role counts:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch user role counts',
            error: error.message
        });
    }
};