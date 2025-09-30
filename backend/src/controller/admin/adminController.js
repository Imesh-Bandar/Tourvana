/**
 * Admin dashboard controller
 * Handles admin-specific operations including user management and statistics
 */

import User from '../../models/Auth/User.Model.js';
import { getFileUrl } from '../../middleware/upload.js';

/**
 * Get dashboard statistics and counts
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getDashboardStats = async (req, res) => {
    try {
        // Get total user count
        const totalUsers = await User.countDocuments();

        // Get role counts
        const roleCounts = await User.aggregate([
            {
                $group: {
                    _id: '$primary_role',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get verification status counts
        const verificationCounts = await User.aggregate([
            {
                $group: {
                    _id: '$verification_status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get active/inactive counts
        const activeCounts = await User.aggregate([
            {
                $group: {
                    _id: '$is_active',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get recent registrations (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const recentRegistrations = await User.countDocuments({
            createdAt: { $gte: thirtyDaysAgo }
        });

        // Format role counts for easy access
        const roleStats = {};
        roleCounts.forEach(role => {
            roleStats[role._id] = role.count;
        });

        // Format verification status counts
        const verificationStats = {};
        verificationCounts.forEach(status => {
            verificationStats[status._id] = status.count;
        });

        // Format active status counts
        const activeStats = {};
        activeCounts.forEach(status => {
            activeStats[status._id ? 'active' : 'inactive'] = status.count;
        });

        // Get pending approvals count for providers
        const pendingApprovals = await User.countDocuments({
            $or: [
                { 'roles.tour_guide.approval_status': 'pending' },
                { 'roles.food_provider.approval_status': 'pending' },
                { 'roles.event_manager.approval_status': 'pending' },
                { 'roles.hotel_manager.approval_status': 'pending' }
            ]
        });

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                recentRegistrations,
                pendingApprovals,
                roleCounts: {
                    admin: roleStats.admin || 0,
                    tourist: roleStats.tourist || 0,
                    tour_guide: roleStats.tour_guide || 0,
                    food_provider: roleStats.food_provider || 0,
                    event_manager: roleStats.event_manager || 0,
                    hotel_manager: roleStats.hotel_manager || 0
                },
                verificationStatus: {
                    pending: verificationStats.pending || 0,
                    verified: verificationStats.verified || 0,
                    rejected: verificationStats.rejected || 0
                },
                activeStatus: {
                    active: activeStats.active || 0,
                    inactive: activeStats.inactive || 0
                }
            }
        });

    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get all users with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Build filter object
        const filter = {};
        
        if (req.query.role) {
            filter.primary_role = req.query.role;
        }
        
        if (req.query.verification_status) {
            filter.verification_status = req.query.verification_status;
        }
        
        if (req.query.is_active !== undefined) {
            filter.is_active = req.query.is_active === 'true';
        }

        if (req.query.search) {
            filter.$or = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { email: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        // Get users with pagination
        const users = await User.find(filter)
            .select('-password_hash -reset_password_token -email_verification_token')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // Get total count for pagination
        const totalUsers = await User.countDocuments(filter);
        const totalPages = Math.ceil(totalUsers / limit);

        // Format users with file URLs
        const formattedUsers = users.map(user => ({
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
            role_info: getRoleInfo(user.primary_role, user.roles)
        }));

        res.status(200).json({
            success: true,
            data: {
                users: formattedUsers,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalUsers,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            }
        });

    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get user details by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserDetails = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId)
            .select('-password_hash -reset_password_token -email_verification_token');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Format user with complete details
        const userDetails = {
            id: user._id,
            name: user.name,
            email: user.email,
            contact_number: user.contact_number,
            profile_picture: user.profile_picture ? getFileUrl(user.profile_picture) : '',
            role: user.primary_role,
            verification_status: user.verification_status,
            is_active: user.is_active,
            created_at: user.createdAt || user.created_at,
            updated_at: user.updatedAt,
            last_login: user.last_login,
            roles: formatRoleData(user.primary_role, user.roles)
        };

        res.status(200).json({
            success: true,
            data: userDetails
        });

    } catch (error) {
        console.error('Get user details error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user details',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Update user status (activate/deactivate)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { is_active } = req.body;

        if (typeof is_active !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'is_active must be a boolean value'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { is_active },
            { new: true }
        ).select('-password_hash');

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: `User ${is_active ? 'activated' : 'deactivated'} successfully`,
            data: {
                id: updatedUser._id,
                name: updatedUser.name,
                is_active: updatedUser.is_active
            }
        });

    } catch (error) {
        console.error('Update user status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating user status',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
        });
    }
};

/**
 * Approve or reject provider applications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateProviderStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { status, comments } = req.body;
        const adminId = req.user._id;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be either approved or rejected'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const userRole = user.primary_role;
        if (!['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].includes(userRole)) {
            return res.status(400).json({
                success: false,
                message: 'User is not a provider type'
            });
        }

        // Update role-specific approval status
        const updateData = {};
        updateData[`roles.${userRole}.approval_status`] = status;
        updateData[`roles.${userRole}.approval_date`] = new Date();
        updateData[`roles.${userRole}.approved_by`] = adminId;
        
        if (status === 'rejected' && comments) {
            updateData[`roles.${userRole}.rejection_reason`] = comments;
            updateData[`roles.${userRole}.rejection_date`] = new Date();
        } else if (status === 'approved' && comments) {
            updateData[`roles.${userRole}.approval_comments`] = comments;
        }

        // Also update main verification status
        updateData.verification_status = status === 'approved' ? 'verified' : 'rejected';

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: `Provider application ${status} successfully`,
            data: {
                id: updatedUser._id,
                name: updatedUser.name,
                role: updatedUser.primary_role,
                verification_status: updatedUser.verification_status,
                approval_status: updatedUser.roles[userRole]?.approval_status
            }
        });

    } catch (error) {
        console.error('Update provider status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating provider status',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
        });
    }
};

/**
 * Generate user report
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const generateUserReport = async (req, res) => {
    try {
        const { format = 'json', startDate, endDate, role } = req.query;

        // Build filter for date range
        const filter = {};
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        if (role) {
            filter.primary_role = role;
        }

        // Get aggregated data
        const reportData = await User.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        role: '$primary_role',
                        verification_status: '$verification_status',
                        month: { $month: '$createdAt' },
                        year: { $year: '$createdAt' }
                    },
                    count: { $sum: 1 },
                    users: {
                        $push: {
                            id: '$_id',
                            name: '$name',
                            email: '$email',
                            created_at: '$createdAt'
                        }
                    }
                }
            },
            {
                $sort: { '_id.year': -1, '_id.month': -1 }
            }
        ]);

        // Get summary statistics
        const summary = await User.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    totalUsers: { $sum: 1 },
                    roleBreakdown: {
                        $push: '$primary_role'
                    },
                    verificationBreakdown: {
                        $push: '$verification_status'
                    }
                }
            }
        ]);

        const report = {
            generatedAt: new Date(),
            filters: { startDate, endDate, role },
            summary: summary[0] || { totalUsers: 0, roleBreakdown: [], verificationBreakdown: [] },
            data: reportData
        };

        if (format === 'csv') {
            // Convert to CSV format
            let csv = 'Role,Verification Status,Month,Year,Count\n';
            reportData.forEach(item => {
                csv += `${item._id.role},${item._id.verification_status},${item._id.month},${item._id.year},${item.count}\n`;
            });

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=user-report.csv');
            return res.send(csv);
        }

        res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        console.error('Generate user report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating user report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
        });
    }
};

// Helper functions
function getRoleInfo(role, roles) {
    const info = { role, status: 'active' };
    
    if (roles && roles[role]) {
        const roleData = roles[role];
        if (roleData.approval_status) {
            info.approval_status = roleData.approval_status;
        }
    }
    
    return info;
}

function formatRoleData(primaryRole, roles) {
    if (!roles || !roles[primaryRole]) return null;
    
    const roleData = roles[primaryRole];
    
    // Convert document paths to URLs for tour guides
    if (primaryRole === 'tour_guide' && roleData.verification_documents) {
        roleData.verification_documents = roleData.verification_documents.map(doc => getFileUrl(doc));
    }
    
    return { [primaryRole]: roleData };
}

export default {
    getDashboardStats,
    getAllUsers,
    getUserDetails,
    updateUserStatus,
    updateProviderStatus,
    generateUserReport
};