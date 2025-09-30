/**
 * Admin dashboard controller
 * Handles admin-specific operations including user management and statistics
 */

import User from '../../models/Auth/User.Model.js';
import { getFileUrl } from '../../middleware/upload.js';
import fs from 'fs';
import path from 'path';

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

/**
 * Download user details as PDF
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const downloadUserPDF = async (req, res) => {
    try {
        const { userId } = req.params;

        const user = await User.findById(userId).select('-password_hash');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Format user data for PDF
        const userData = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.primary_role,
            contact_number: user.contact_number,
            verification_status: user.verification_status,
            is_active: user.is_active,
            created_at: user.createdAt || user.created_at,
            last_login: user.last_login,
            profile_picture: user.profile_picture ? getFileUrl(user.profile_picture) : null,
            role_details: formatRoleData(user.primary_role, user.roles)
        };

        // Generate HTML content for PDF
        const htmlContent = generateUserPDFHTML(userData);

        // For development, we'll generate a simple HTML response
        // In production, you would use a PDF generation library like puppeteer
        if (process.env.NODE_ENV === 'development') {
            res.setHeader('Content-Type', 'text/html');
            res.setHeader('Content-Disposition', `inline; filename=user-${user.name.replace(/\s+/g, '-')}-details.html`);
            return res.send(htmlContent);
        }

        // In production, generate actual PDF
        // This would require installing a PDF generation library
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=user-${user.name.replace(/\s+/g, '-')}-details.pdf`);
        
        // For now, send HTML content with PDF headers
        // TODO: Implement actual PDF generation with puppeteer or similar
        res.send(htmlContent);

    } catch (error) {
        console.error('Download user PDF error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating user PDF',
            error: process.env.NODE_ENV === 'development' ? error.message : 'PDF generation failed'
        });
    }
};

/**
 * Generate HTML content for user PDF
 * @param {Object} userData - User data object
 * @returns {String} HTML content
 */
function generateUserPDFHTML(userData) {
    const formatDate = (date) => {
        return date ? new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }) : 'N/A';
    };

    const getRoleDisplayName = (role) => {
        const roleNames = {
            tourist: 'Tourist',
            tour_guide: 'Tour Guide',
            food_provider: 'Food Provider',
            event_manager: 'Event Manager',
            hotel_manager: 'Hotel Manager',
            admin: 'Administrator'
        };
        return roleNames[role] || role;
    };

    const getStatusBadge = (status) => {
        const statusColors = {
            verified: '#10b981',
            pending: '#f59e0b',
            rejected: '#ef4444'
        };
        return `<span style="background: ${statusColors[status] || '#6b7280'}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold;">${status.toUpperCase()}</span>`;
    };

    let roleDetailsHTML = '';
    if (userData.role_details && userData.role_details[userData.role]) {
        const roleData = userData.role_details[userData.role];
        roleDetailsHTML = `
            <div class="role-details">
                <h3>${getRoleDisplayName(userData.role)} Information</h3>
                <div class="details-grid">
                    ${Object.entries(roleData).map(([key, value]) => {
                        if (key === 'verification_documents') return '';
                        return `
                            <div class="detail-item">
                                <span class="label">${key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</span>
                                <span class="value">${Array.isArray(value) ? value.join(', ') : value || 'N/A'}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>User Details - ${userData.name}</title>
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; }
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    line-height: 1.6; 
                    color: #333; 
                    background: #f8fafc;
                    padding: 20px;
                }
                .container { 
                    max-width: 800px; 
                    margin: 0 auto; 
                    background: white; 
                    border-radius: 12px; 
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                    overflow: hidden;
                }
                .header { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; 
                    padding: 30px; 
                    text-align: center; 
                }
                .header h1 { font-size: 28px; margin-bottom: 10px; }
                .header p { opacity: 0.9; font-size: 16px; }
                .content { padding: 30px; }
                .user-info { 
                    display: grid; 
                    grid-template-columns: auto 1fr; 
                    gap: 20px; 
                    margin-bottom: 30px;
                    align-items: start;
                }
                .profile-section { text-align: center; }
                .profile-picture { 
                    width: 120px; 
                    height: 120px; 
                    border-radius: 50%; 
                    object-fit: cover; 
                    border: 4px solid #e5e7eb;
                    margin-bottom: 15px;
                }
                .basic-info h2 { 
                    color: #1f2937; 
                    margin-bottom: 20px; 
                    border-bottom: 2px solid #e5e7eb; 
                    padding-bottom: 10px;
                }
                .info-grid { 
                    display: grid; 
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
                    gap: 15px; 
                }
                .info-item { 
                    padding: 15px; 
                    background: #f9fafb; 
                    border-radius: 8px; 
                    border-left: 4px solid #667eea;
                }
                .info-item .label { 
                    font-weight: 600; 
                    color: #374151; 
                    display: block; 
                    margin-bottom: 5px;
                    font-size: 14px;
                }
                .info-item .value { 
                    color: #1f2937; 
                    font-size: 16px;
                }
                .role-details { 
                    margin-top: 30px; 
                    padding-top: 30px; 
                    border-top: 2px solid #e5e7eb; 
                }
                .role-details h3 { 
                    color: #1f2937; 
                    margin-bottom: 20px; 
                    font-size: 20px;
                }
                .details-grid { 
                    display: grid; 
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
                    gap: 15px; 
                }
                .detail-item { 
                    padding: 12px 15px; 
                    background: #f0f9ff; 
                    border-radius: 6px; 
                    border-left: 3px solid #0ea5e9;
                }
                .detail-item .label { 
                    font-weight: 600; 
                    color: #0c4a6e; 
                    font-size: 13px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 4px;
                    display: block;
                }
                .detail-item .value { 
                    color: #1e293b; 
                    font-size: 14px;
                }
                .footer { 
                    background: #f3f4f6; 
                    padding: 20px; 
                    text-align: center; 
                    font-size: 12px; 
                    color: #6b7280; 
                    border-top: 1px solid #e5e7eb;
                }
                @media print {
                    body { background: white; padding: 0; }
                    .container { box-shadow: none; }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🌍 Touvana Platform</h1>
                    <p>User Profile Report</p>
                </div>
                
                <div class="content">
                    <div class="user-info">
                        <div class="profile-section">
                            ${userData.profile_picture ? 
                                `<img src="${userData.profile_picture}" alt="Profile Picture" class="profile-picture">` :
                                `<div class="profile-picture" style="background: #e5e7eb; display: flex; align-items: center; justify-content: center; font-size: 24px; color: #6b7280;">👤</div>`
                            }
                            <div>${getStatusBadge(userData.verification_status)}</div>
                        </div>
                        
                        <div class="basic-info">
                            <h2>User Information</h2>
                            <div class="info-grid">
                                <div class="info-item">
                                    <span class="label">Full Name</span>
                                    <span class="value">${userData.name}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">Email Address</span>
                                    <span class="value">${userData.email}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">Role</span>
                                    <span class="value">${getRoleDisplayName(userData.role)}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">Contact Number</span>
                                    <span class="value">${userData.contact_number || 'N/A'}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">Account Status</span>
                                    <span class="value">${userData.is_active ? '✅ Active' : '❌ Inactive'}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">Member Since</span>
                                    <span class="value">${formatDate(userData.created_at)}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">Last Login</span>
                                    <span class="value">${formatDate(userData.last_login)}</span>
                                </div>
                                <div class="info-item">
                                    <span class="label">User ID</span>
                                    <span class="value">${userData.id}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    ${roleDetailsHTML}
                </div>
                
                <div class="footer">
                    <p>Generated on ${formatDate(new Date())} | Touvana Admin Panel</p>
                    <p>This document contains confidential user information. Handle with care.</p>
                </div>
            </div>
        </body>
        </html>
    `;
}

export default {
    getDashboardStats,
    getAllUsers,
    getUserDetails,
    updateUserStatus,
    updateProviderStatus,
    generateUserReport,
    downloadUserPDF
};