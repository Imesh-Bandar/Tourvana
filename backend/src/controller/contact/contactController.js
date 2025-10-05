/**
 * Contact Controller
 * Handles contact form submissions and admin operations
 */

import Contact from '../../models/Contact.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Submit contact form
 * @route POST /api/contact/submit
 * @access Public
 */
export const submitContactForm = async (req, res) => {
    try {
        const { name, email, phone, subject, message, contactType } = req.body;

        // Validation
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Create contact submission
        const contact = await Contact.create({
            name,
            email,
            phone,
            subject,
            message,
            contactType: contactType || 'general'
        });

        // Send notification email to admin (optional - configure admin email in env)
        try {
            if (process.env.ADMIN_EMAIL) {
                await sendEmail({
                    to: process.env.ADMIN_EMAIL,
                    subject: `New Contact Form Submission: ${subject}`,
                    html: `
                        <h2>New Contact Form Submission</h2>
                        <p><strong>From:</strong> ${name} (${email})</p>
                        <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
                        <p><strong>Type:</strong> ${contactType || 'general'}</p>
                        <p><strong>Subject:</strong> ${subject}</p>
                        <p><strong>Message:</strong></p>
                        <p>${message}</p>
                        <hr>
                        <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
                    `
                });
            }
        } catch (emailError) {
            console.error('Error sending notification email:', emailError);
            // Don't fail the request if email fails
        }

        res.status(201).json({
            success: true,
            message: 'Thank you for contacting us! We will get back to you soon.',
            data: {
                contactId: contact._id
            }
        });
    } catch (error) {
        console.error('Error submitting contact form:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit contact form',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
        });
    }
};

/**
 * Get all contact submissions (Admin only)
 * @route GET /api/contact/all
 * @access Private/Admin
 */
export const getAllContacts = async (req, res) => {
    try {
        const { status, page = 1, limit = 20, sort = '-createdAt' } = req.query;

        // Build query
        const query = {};
        if (status) {
            query.status = status;
        }

        // Calculate skip value for pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Fetch contacts with pagination
        const contacts = await Contact.find(query)
            .sort(sort)
            .limit(parseInt(limit))
            .skip(skip)
            .populate('resolved_by', 'name email');

        // Get total count
        const total = await Contact.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                contacts,
                pagination: {
                    total,
                    page: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    limit: parseInt(limit)
                }
            }
        });
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch contacts',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
        });
    }
};

/**
 * Get contact by ID (Admin only)
 * @route GET /api/contact/:id
 * @access Private/Admin
 */
export const getContactById = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id)
            .populate('resolved_by', 'name email');

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact submission not found'
            });
        }

        res.status(200).json({
            success: true,
            data: { contact }
        });
    } catch (error) {
        console.error('Error fetching contact:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch contact',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
        });
    }
};

/**
 * Update contact status (Admin only)
 * @route PUT /api/contact/:id/status
 * @access Private/Admin
 */
export const updateContactStatus = async (req, res) => {
    try {
        const { status, admin_notes } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }

        const updateData = { status };
        
        if (admin_notes) {
            updateData.admin_notes = admin_notes;
        }

        if (status === 'resolved' || status === 'closed') {
            updateData.resolved_by = req.user._id;
            updateData.resolved_at = new Date();
        }

        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('resolved_by', 'name email');

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact submission not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Contact status updated successfully',
            data: { contact }
        });
    } catch (error) {
        console.error('Error updating contact:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update contact',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
        });
    }
};

/**
 * Delete contact (Admin only)
 * @route DELETE /api/contact/:id
 * @access Private/Admin
 */
export const deleteContact = async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: 'Contact submission not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Contact deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete contact',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
        });
    }
};

/**
 * Get contact statistics (Admin only)
 * @route GET /api/contact/stats
 * @access Private/Admin
 */
export const getContactStats = async (req, res) => {
    try {
        const stats = await Contact.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const formattedStats = {
            total: 0,
            new: 0,
            in_progress: 0,
            resolved: 0,
            closed: 0
        };

        stats.forEach(stat => {
            formattedStats[stat._id] = stat.count;
            formattedStats.total += stat.count;
        });

        // Get type breakdown
        const typeStats = await Contact.aggregate([
            {
                $group: {
                    _id: '$contactType',
                    count: { $sum: 1 }
                }
            }
        ]);

        const typeBreakdown = {};
        typeStats.forEach(stat => {
            typeBreakdown[stat._id] = stat.count;
        });

        res.status(200).json({
            success: true,
            data: {
                statusStats: formattedStats,
                typeStats: typeBreakdown
            }
        });
    } catch (error) {
        console.error('Error fetching contact stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
        });
    }
};

export default {
    submitContactForm,
    getAllContacts,
    getContactById,
    updateContactStatus,
    deleteContact,
    getContactStats
};
