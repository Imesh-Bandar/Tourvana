/**
 * Contact Controller
 * Handles contact form submissions and admin operations
 */

import Contact from '../../models/Contact/Contact.model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Submit a new contact form
 * @route POST /api/v1/contacts/submit
 * @access Public
 */
export const submitContactForm = async (req, res) => {
    try {
        const { name, email, subject, message, contactType = 'general' } = req.body;

        // Validate required fields
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: name, email, subject, message'
            });
        }

        // Create new contact submission
        const contact = new Contact({
            name,
            email,
            subject,
            message,
            contactType,
            status: 'new'
        });

        await contact.save();

        res.status(201).json({
            success: true,
            message: 'Contact form submitted successfully',
            data: {
                id: contact._id
            }
        });

    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while submitting contact form',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get all contact submissions (Admin only)
 * @route GET /api/v1/contacts/all
 * @access Admin
 */
export const getAllContacts = async (req, res) => {
    try {
        const { status, page = 1, limit = 20, sortBy = 'createdAt', order = 'desc' } = req.query;

        // Build query
        const query = {};
        if (status && status !== 'all') {
            query.status = status;
        }

        // Pagination
        const pageNumber = parseInt(page);
        const pageSize = parseInt(limit);
        const skip = (pageNumber - 1) * pageSize;

        // Sort options
        const sortOptions = {};
        sortOptions[sortBy] = order === 'asc' ? 1 : -1;

        const contacts = await Contact.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(pageSize);

        const total = await Contact.countDocuments(query);

        res.status(200).json({
            success: true,
            message: 'Contact submissions retrieved successfully',
            data: {
                contacts,
                pagination: {
                    total,
                    page: pageNumber,
                    pages: Math.ceil(total / pageSize),
                    limit: pageSize
                }
            }
        });

    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching contacts',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get contact statistics (Admin only)
 * @route GET /api/v1/contacts/stats
 * @access Admin
 */
export const getContactStats = async (req, res) => {
    try {
        // Get counts by status
        const statusStats = await Contact.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Convert to object for easier access
        const statusCounts = {};
        let total = 0;

        statusStats.forEach(stat => {
            statusCounts[stat._id] = stat.count;
            total += stat.count;
        });

        // Add total
        statusCounts.total = total;

        // Get counts by contact type
        const typeStats = await Contact.aggregate([
            {
                $group: {
                    _id: '$contactType',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Daily submissions for the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const dailyStats = await Contact.aggregate([
            {
                $match: {
                    createdAt: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        res.status(200).json({
            success: true,
            message: 'Contact statistics retrieved successfully',
            data: {
                statusStats: statusCounts,
                typeStats,
                dailyStats
            }
        });

    } catch (error) {
        console.error('Error fetching contact stats:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching contact statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get a single contact by ID (Admin only)
 * @route GET /api/v1/contacts/:id
 * @access Admin
 */
export const getContactById = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact submission not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Contact submission retrieved successfully',
            data: contact
        });

    } catch (error) {
        console.error('Error fetching contact details:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching contact details',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Update contact status (Admin only)
 * @route PUT /api/v1/contacts/:id/status
 * @access Admin
 */
export const updateContactStatus = async (req, res) => {
    try {
        const { status, admin_notes } = req.body;

        // Validate status
        const validStatuses = ['new', 'in_progress', 'resolved', 'closed'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: new, in_progress, resolved, closed'
            });
        }

        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact submission not found'
            });
        }

        // Update status and notes
        contact.status = status;
        if (admin_notes) {
            contact.admin_notes = admin_notes;
        }
        contact.updated_by = req.user.userId;
        contact.updated_at = Date.now();

        await contact.save();

        res.status(200).json({
            success: true,
            message: 'Contact status updated successfully',
            data: contact
        });

    } catch (error) {
        console.error('Error updating contact status:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating contact status',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Delete a contact submission (Admin only)
 * @route DELETE /api/v1/contacts/:id
 * @access Admin
 */
export const deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact submission not found'
            });
        }

        await Contact.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Contact submission deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting contact',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

export default {
    submitContactForm,
    getAllContacts,
    getContactById,
    updateContactStatus,
    getContactStats,
    deleteContact
};
