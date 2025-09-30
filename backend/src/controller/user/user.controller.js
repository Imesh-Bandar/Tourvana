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
                id: userObj._id.toString(),
                _id: userObj._id,
                name: userObj.name,
                email: userObj.email,
                role: userObj.primary_role,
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

/**
 * Get service providers pending verification
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPendingVerifications = async (req, res) => {
    try {
        const { providerType } = req.params;
        const { full } = req.query; // Add support for full data parameter

        // Validate provider type
        const validProviderTypes = ['tour_guide', 'hotel_manager', 'food_provider', 'event_manager', 'all'];

        if (!validProviderTypes.includes(providerType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid provider type. Must be one of: ${validProviderTypes.join(', ')}`
            });
        }

        // Build query based on provider type
        let query = { verification_status: "pending" };

        if (providerType !== 'all') {
            query.primary_role = providerType;
        } else {
            // For 'all', get any provider type that's not a regular user or admin
            query.primary_role = {
                $in: ['tour_guide', 'hotel_manager', 'food_provider', 'event_manager']
            };
        }

        // Determine which fields to select based on full parameter
        let selectionFields;
        if (full === 'true') {
            selectionFields = ''; // Select all fields
        } else {
            selectionFields = '_id name email profile_picture primary_role created_at verification_status';
        }

        // Get providers based on query
        const pendingProviders = await User.find(query).select(selectionFields);

        if (!pendingProviders || pendingProviders.length === 0) {
            return res.status(200).json({
                success: true,
                message: `No pending verification requests found for ${providerType === 'all' ? 'any provider' : providerType}`,
                count: 0,
                data: []
            });
        }

        // If requesting full data, format the response to include role-specific details
        let formattedProviders = pendingProviders;
        if (full === 'true') {
            formattedProviders = pendingProviders.map(provider => {
                const providerObj = provider.toObject();
                const roleType = providerObj.primary_role;
                const roleSpecificData = providerObj.roles && providerObj.roles[roleType] ?
                    providerObj.roles[roleType] : {};

                return {
                    id: providerObj._id.toString(),
                    _id: providerObj._id,
                    name: providerObj.name,
                    email: providerObj.email,
                    role: providerObj.primary_role,
                    primary_role: providerObj.primary_role,
                    verification_status: providerObj.verification_status,
                    contact_number: providerObj.contact_number,
                    profile_picture: providerObj.profile_picture,
                    created_at: providerObj.created_at,
                    last_login: providerObj.last_login,
                    is_active: providerObj.is_active,
                    role_details: roleSpecificData
                };
            });
        }

        return res.status(200).json({
            success: true,
            count: formattedProviders.length,
            data: formattedProviders
        });
    } catch (error) {
        console.error("Error fetching pending verifications:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching pending verifications",
            error: error.message
        });
    }
};

/**
 * Approve a specific service provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const approveProvider = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { status, comments } = req.body;

        if (!providerId) {
            return res.status(400).json({
                success: false,
                message: "Provider ID is required"
            });
        }

        // Default status is 'approved' if not specified (changed from 'verified' to 'approved')
        const approvalStatus = status || 'approved';

        // Validate approval status - using the correct enum values
        const validStatuses = ['approved', 'rejected', 'pending'];
        if (!validStatuses.includes(approvalStatus)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
        }

        // Find the provider
        const provider = await User.findById(providerId);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found"
            });
        }

        // Check if this is a service provider role
        const serviceProviderRoles = ['tour_guide', 'hotel_manager', 'food_provider', 'event_manager'];
        if (!serviceProviderRoles.includes(provider.primary_role)) {
            return res.status(400).json({
                success: false,
                message: `User is not a service provider. Current role: ${provider.primary_role}`
            });
        }

        // Update provider verification status
        // Map approval status to verification status if they're different
        provider.verification_status = approvalStatus === 'approved' ? 'verified' : approvalStatus;

        // Get role-specific structure
        const roleType = provider.primary_role;

        // Ensure the roles structure exists
        if (!provider.roles) {
            provider.roles = {};
        }
        if (!provider.roles[roleType]) {
            provider.roles[roleType] = {};
        }

        // Update role-specific approval info with correct enum value
        provider.roles[roleType].approval_status = approvalStatus;
        provider.roles[roleType].approval_date = new Date();
        provider.roles[roleType].approved_by = req.user._id;

        // Add comments if provided
        if (comments) {
            if (approvalStatus === 'approved') {
                provider.roles[roleType].approval_comments = comments;
            } else if (approvalStatus === 'rejected') {
                provider.roles[roleType].rejection_reason = comments;
                provider.roles[roleType].rejection_date = new Date();
            }
        }

        await provider.save();

        // Send notification to user (implemented separately in a notification service)
        // sendNotification(provider._id, `Your ${roleType.replace('_', ' ')} account has been ${approvalStatus}`);

        return res.status(200).json({
            success: true,
            message: `Provider ${provider.name} (${roleType}) has been ${approvalStatus}`,
            data: {
                providerId: provider._id,
                name: provider.name,
                email: provider.email,
                role: provider.primary_role,
                verification_status: provider.verification_status
            }
        });
    } catch (error) {
        console.error("Error approving provider:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while approving provider",
            error: error.message
        });
    }
};

/**
 * Verify a service provider (enhanced version of existing function)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const verifyServiceProvider = async (req, res) => {
    try {
        const { providerType } = req.params;
        const { userId, approved, reason } = req.body;

        // Validate required fields
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        if (approved === undefined) {
            return res.status(400).json({
                success: false,
                message: "Approval decision is required (approved: true/false)"
            });
        }

        // Validate provider type
        const validProviderTypes = ['tour_guide', 'hotel_manager', 'food_provider', 'event_manager'];

        if (!validProviderTypes.includes(providerType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid provider type. Must be one of: ${validProviderTypes.join(', ')}`
            });
        }

        // Find the user
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Verify that user has the correct role
        if (user.primary_role !== providerType) {
            return res.status(400).json({
                success: false,
                message: `User is not a ${providerType}`
            });
        }

        // Update verification status
        user.verification_status = approved ? 'verified' : 'rejected';

        // Ensure the roles structure exists
        if (!user.roles) {
            user.roles = {};
        }
        if (!user.roles[providerType]) {
            user.roles[providerType] = {};
        }

        // Update role-specific approval info
        user.roles[providerType].approval_status = approved ? 'approved' : 'rejected';
        user.roles[providerType].approval_date = new Date();
        user.roles[providerType].approved_by = req.user._id;

        // If rejected, store the reason
        if (!approved && reason) {
            user.roles[providerType].rejection_reason = reason;
            user.roles[providerType].rejection_date = new Date();
        }

        // Save the user
        await user.save();

        // Prepare response with additional approval details
        const response = {
            success: true,
            message: `${providerType.replace('_', ' ')} ${approved ? 'verified' : 'rejected'} successfully`,
            data: {
                userId: user._id,
                name: user.name,
                email: user.email,
                primary_role: user.primary_role,
                verification_status: user.verification_status,
                approval_details: {
                    status: approved ? 'approved' : 'rejected',
                    date: user.roles[providerType].approval_date,
                    approved_by: req.user._id
                }
            }
        };

        // Add rejection reason if applicable
        if (!approved && reason) {
            response.data.rejection_reason = reason;
        }

        return res.status(200).json(response);
    } catch (error) {
        console.error("Error verifying service provider:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while verifying service provider",
            error: error.message
        });
    }
};