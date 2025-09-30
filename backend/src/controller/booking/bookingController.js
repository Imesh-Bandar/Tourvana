



/**
 * Booking controller for managing tourist bookings and provider responses
 */

import GeneralBooking from '../../models/Booking/Booking.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail as sendNotificationEmail } from '../../mail/email.js';
import mongoose from 'mongoose';

/**
 * Create a new booking request
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createBooking = async (req, res) => {
    try {
        const {
            provider_id,
            provider_type,
            service_date,
            service_time,
            duration,
            group_size,
            total_cost,
            special_requests,
            contact_number,
            contact_email,
            location,
            additional_info
        } = req.body;

        // Validate tourist
        const tourist = await User.findById(req.user.userId);
        if (!tourist || tourist.primary_role !== 'tourist') {
            return res.status(403).json({
                success: false,
                message: 'Only tourists can create bookings'
            });
        }

        // Validate provider
        const provider = await User.findById(provider_id);
        if (!provider || provider.primary_role !== provider_type) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found or invalid provider type'
            });
        }

        // Validate required fields
        const missingFields = [];
        if (!service_date || service_date === '' || service_date === 'undefined' || service_date === 'null') {
            missingFields.push('service_date');
        }
        if (!service_time || service_time === '' || service_time === 'undefined' || service_time === 'null') {
            missingFields.push('service_time');
        }
        if (!location || location.toString().trim() === '' || location === 'undefined' || location === 'null') {
            missingFields.push('location');
        }
        if (!contact_email || contact_email === '' || contact_email === 'undefined' || contact_email === 'null') {
            missingFields.push('contact_email');
        }
        if (!contact_number || contact_number === '' || contact_number === 'undefined' || contact_number === 'null') {
            missingFields.push('contact_number');
        }
        if (!duration || duration === '' || duration === 'undefined' || duration === 'null') {
            missingFields.push('duration');
        }
        if (!group_size || group_size === '' || group_size === 'undefined' || group_size === 'null') {
            missingFields.push('group_size');
        }
        if (!total_cost || total_cost === '' || total_cost === 'undefined' || total_cost === 'null') {
            missingFields.push('total_cost');
        }

        if (missingFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${missingFields.join(', ')}`
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(contact_email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        // Validate service_time format (should be in HH:MM format)
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(service_time)) {
            return res.status(400).json({
                success: false,
                message: 'Service time must be in HH:MM format (e.g., 14:30)'
            });
        }

        // Validate and parse numeric fields
        // Clean and parse duration
        const durationStr = String(duration).trim();
        const parsedDuration = parseFloat(durationStr);

        // Clean and parse group size
        const groupSizeStr = String(group_size).trim();
        const parsedGroupSize = parseInt(groupSizeStr, 10);

        // Clean and parse total cost
        const totalCostStr = String(total_cost).trim();
        const parsedTotalCost = parseFloat(totalCostStr);

        if (isNaN(parsedDuration) || parsedDuration <= 0) {
            return res.status(400).json({
                success: false,
                message: `Duration must be a valid positive number. Received: "${duration}"`
            });
        }

        if (isNaN(parsedGroupSize) || parsedGroupSize <= 0) {
            return res.status(400).json({
                success: false,
                message: `Group size must be a valid positive integer. Received: "${group_size}"`
            });
        }

        if (isNaN(parsedTotalCost) || parsedTotalCost < 0) {
            return res.status(400).json({
                success: false,
                message: `Total cost must be a valid non-negative number. Received: "${total_cost}"`
            });
        }

        // Validate service date (must be in the future)
        const serviceDate = new Date(service_date);
        
        if (isNaN(serviceDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: `Invalid service date format. Please provide a valid date. Received: "${service_date}"`
            });
        }

        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        if (serviceDate < tomorrow) {
            return res.status(400).json({
                success: false,
                message: 'Service date must be at least tomorrow'
            });
        }

        // Create booking (booking_id will be auto-generated by pre-save hook if not provided)
        const booking = new GeneralBooking({
            tourist_id: req.user.userId,
            provider_id,
            provider_type,
            service_date: serviceDate,
            service_time,
            duration: parsedDuration,
            group_size: parsedGroupSize,
            total_cost: parsedTotalCost,
            special_requests: special_requests || '',
            contact_number,
            contact_email,
            location: location?.toString().trim(), // Location as user-provided string (not Google Maps)
            additional_info: additional_info || '',
            hourly_rate: provider.roles?.[provider_type]?.hourly_rate || 0
        });

        await booking.save();

        // Add notification record
        booking.notifications_sent.push({
            type: 'booking_created',
            recipient: 'provider'
        });
        await booking.save();

        // Send notification email to provider
        try {
            await sendNotificationEmail({
                to: provider.email,
                subject: 'New Booking Request',
                template: 'booking_request',
                data: {
                    provider_name: provider.name,
                    tourist_name: tourist.name,
                    service_date: serviceDate.toLocaleDateString(),
                    service_time,
                    duration: booking.getDurationText(),
                    group_size,
                    location,
                    special_requests,
                    booking_id: booking.booking_id,
                    dashboard_url: `${process.env.FRONTEND_URL}/${provider_type}/dashboard`
                }
            });
        } catch (emailError) {
            console.error('Failed to send booking notification email:', emailError);
            // Don't fail the booking creation if email fails
        }

        // Populate the booking with user details for response
        const populatedBooking = await GeneralGeneralBooking.findById(booking._id)
            .populate('tourist_id', 'name email contact_number')
            .populate('provider_id', 'name email contact_number');

        res.status(201).json({
            success: true,
            message: 'Booking request created successfully',
            data: {
                booking_id: booking.booking_id,
                booking: populatedBooking
            }
        });

    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating booking',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
        });
    }
};

/**
 * Get bookings for a tourist
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getTouristBookings = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = { tourist_id: req.user.userId };
        if (status && status !== 'all') {
            filter.status = status;
        }

        // Get bookings with pagination
        const [bookings, totalCount] = await Promise.all([
            GeneralBooking.find(filter)
                .populate('provider_id', 'name email contact_number profile_picture primary_role roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            GeneralBooking.countDocuments(filter)
        ]);

        // Format bookings for response
        const formattedBookings = bookings.map(booking => ({
            ...booking.toObject(),
            can_cancel: booking.canBeCancelled(),
            is_upcoming: booking.isUpcoming(),
            duration_text: booking.getDurationText()
        }));

        res.status(200).json({
            success: true,
            data: {
                bookings: formattedBookings,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });

    } catch (error) {
        console.error('Get tourist bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get bookings for a provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProviderBookings = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = { provider_id: req.user.userId };
        if (status && status !== 'all') {
            filter.status = status;
        }

        // Get bookings with pagination
        const [bookings, totalCount] = await Promise.all([
            GeneralBooking.find(filter)
                .populate('tourist_id', 'name email contact_number profile_picture')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            GeneralBooking.countDocuments(filter)
        ]);

        // Format bookings for response
        const formattedBookings = bookings.map(booking => ({
            ...booking.toObject(),
            duration_text: booking.getDurationText(),
            is_upcoming: booking.isUpcoming()
        }));

        res.status(200).json({
            success: true,
            data: {
                bookings: formattedBookings,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });

    } catch (error) {
        console.error('Get provider bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Provider confirms a booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const confirmBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { final_cost, provider_response } = req.body;

        // Find booking
        const booking = await GeneralBooking.findOne({
            _id: bookingId,
            provider_id: req.user.userId,
            status: 'pending'
        }).populate('tourist_id', 'name email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found or cannot be confirmed'
            });
        }

        // Update booking
        booking.status = 'confirmed';
        booking.final_cost = final_cost || booking.total_cost;
        booking.provider_response = provider_response || '';
        booking.provider_response_date = new Date();
        booking.confirmation_date = new Date();

        // Add notification record
        booking.notifications_sent.push({
            type: 'booking_confirmed',
            recipient: 'tourist'
        });

        await booking.save();

        // Send confirmation email to tourist
        try {
            const provider = await User.findById(req.user.userId);
            await sendNotificationEmail({
                to: booking.tourist_id.email,
                subject: 'Booking Confirmed',
                template: 'booking_confirmed',
                data: {
                    tourist_name: booking.tourist_id.name,
                    provider_name: provider.name,
                    service_date: booking.service_date.toLocaleDateString(),
                    service_time: booking.service_time,
                    duration: booking.getDurationText(),
                    location: booking.location,
                    final_cost: booking.final_cost,
                    provider_response,
                    booking_id: booking.booking_id,
                    contact_number: provider.contact_number
                }
            });
        } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Booking confirmed successfully',
            data: { booking }
        });

    } catch (error) {
        console.error('Confirm booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error confirming booking',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Confirmation failed'
        });
    }
};

/**
 * Provider rejects a booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const rejectBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { provider_response } = req.body;

        // Find booking
        const booking = await GeneralBooking.findOne({
            _id: bookingId,
            provider_id: req.user.userId,
            status: 'pending'
        }).populate('tourist_id', 'name email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found or cannot be rejected'
            });
        }

        // Update booking
        booking.status = 'rejected';
        booking.provider_response = provider_response || 'Booking not available';
        booking.provider_response_date = new Date();

        // Add notification record
        booking.notifications_sent.push({
            type: 'booking_rejected',
            recipient: 'tourist'
        });

        await booking.save();

        // Send rejection email to tourist
        try {
            const provider = await User.findById(req.user.userId);
            await sendNotificationEmail({
                to: booking.tourist_id.email,
                subject: 'Booking Request Update',
                template: 'booking_rejected',
                data: {
                    tourist_name: booking.tourist_id.name,
                    provider_name: provider.name,
                    service_date: booking.service_date.toLocaleDateString(),
                    service_time: booking.service_time,
                    provider_response,
                    booking_id: booking.booking_id
                }
            });
        } catch (emailError) {
            console.error('Failed to send rejection email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Booking rejected',
            data: { booking }
        });

    } catch (error) {
        console.error('Reject booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error rejecting booking',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Rejection failed'
        });
    }
};

/**
 * Cancel a booking (tourist or provider)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const cancelBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { cancellation_reason } = req.body;

        // Find booking
        const booking = await GeneralBooking.findById(bookingId)
            .populate('tourist_id', 'name email')
            .populate('provider_id', 'name email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user can cancel this booking
        const isTourist = booking.tourist_id._id.toString() === req.user.userId;
        const isProvider = booking.provider_id._id.toString() === req.user.userId;

        if (!isTourist && !isProvider) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to cancel this booking'
            });
        }

        // Check if booking can be cancelled
        if (!booking.canBeCancelled() && booking.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'This booking cannot be cancelled (less than 24 hours until service or already completed)'
            });
        }

        // Update booking
        booking.status = 'cancelled';
        booking.cancellation_date = new Date();
        booking.cancellation_reason = cancellation_reason || 'Cancelled by user';

        // Add notification record
        booking.notifications_sent.push({
            type: 'booking_cancelled',
            recipient: isTourist ? 'provider' : 'tourist'
        });

        await booking.save();

        // Send cancellation email to the other party
        const recipient = isTourist ? booking.provider_id : booking.tourist_id;
        const cancelledBy = isTourist ? booking.tourist_id.name : booking.provider_id.name;

        try {
            await sendNotificationEmail({
                to: recipient.email,
                subject: 'Booking Cancelled',
                template: 'booking_cancelled',
                data: {
                    recipient_name: recipient.name,
                    cancelled_by: cancelledBy,
                    service_date: booking.service_date.toLocaleDateString(),
                    service_time: booking.service_time,
                    cancellation_reason: booking.cancellation_reason,
                    booking_id: booking.booking_id
                }
            });
        } catch (emailError) {
            console.error('Failed to send cancellation email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: { booking }
        });

    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error cancelling booking',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
        });
    }
};

/**
 * Get booking details by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getBookingDetails = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await GeneralBooking.findById(bookingId)
            .populate('tourist_id', 'name email contact_number profile_picture')
            .populate('provider_id', 'name email contact_number profile_picture primary_role roles');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user has access to this booking
        const isTourist = booking.tourist_id._id.toString() === req.user.userId;
        const isProvider = booking.provider_id._id.toString() === req.user.userId;

        if (!isTourist && !isProvider) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to view this booking'
            });
        }

        // Format booking for response
        const formattedBooking = {
            ...booking.toObject(),
            can_cancel: booking.canBeCancelled(),
            is_upcoming: booking.isUpcoming(),
            duration_text: booking.getDurationText()
        };

        res.status(200).json({
            success: true,
            data: { booking: formattedBooking }
        });

    } catch (error) {
        console.error('Get booking details error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching booking details',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get provider booking statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProviderStats = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        const stats = await GeneralBooking.getStats(req.user.userId, startDate, endDate);
        
        res.status(200).json({
            success: true,
            data: { stats }
        });

    } catch (error) {
        console.error('Get provider stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Stats fetch failed'
        });
    }
};

export default {
    createBooking,
    getTouristBookings,
    getProviderBookings,
    confirmBooking,
    rejectBooking,
    cancelBooking,
    getBookingDetails,
    getProviderStats
};