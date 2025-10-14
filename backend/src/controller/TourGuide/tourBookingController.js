import mongoose from 'mongoose';
import TourBooking from '../../models/Booking/TourBooking.Model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';
import { createNotification } from '../../services/notificationService.js';

/**
 * Create a new tour booking
 */
export const createTourBooking = async (req, res) => {
    try {
        console.log('Received tour booking request:', req.body);
        console.log('User from token:', req.user);

        const {
            tour_guide_id,
            destination,
            start_date,
            end_date,
            number_of_people,
            total_amount,
            special_requests,
            language_preference,
            pickup_location,
            travelers,
            contact_name,
            contact_email,
            contact_phone
        } = req.body;

        // Validation
        if (!tour_guide_id) {
            return res.status(400).json({
                success: false,
                message: 'Tour guide ID is required'
            });
        }

        if (!destination) {
            return res.status(400).json({
                success: false,
                message: 'Destination is required'
            });
        }

        if (!start_date) {
            return res.status(400).json({
                success: false,
                message: 'Start date is required'
            });
        }

        if (!number_of_people || number_of_people < 1) {
            return res.status(400).json({
                success: false,
                message: 'Number of people must be at least 1'
            });
        }

        if (!total_amount || total_amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Total amount must be greater than 0'
            });
        }

        // Get user info
        const user = await User.findById(req.user.userId);
        // Check both JWT token role and database primary_role
        const userRole = req.user.role || user?.primary_role;
        if (!user || userRole !== 'tourist') {
            console.log('User role check failed:', {
                jwt_role: req.user.role,
                db_primary_role: user?.primary_role,
                user_role: userRole
            });
            return res.status(403).json({
                success: false,
                message: 'Only tourists can create tour bookings'
            });
        }

        // Validate tour guide
        const tourGuide = await User.findById(tour_guide_id);
        if (!tourGuide || tourGuide.primary_role !== 'tour_guide') {
            return res.status(404).json({
                success: false,
                message: 'Tour guide not found'
            });
        }

        // Validate dates
        const startDate = new Date(start_date);
        const endDate = new Date(end_date || start_date);
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        if (startDate < now) {
            return res.status(400).json({
                success: false,
                message: 'Start date must be today or in the future'
            });
        }

        if (endDate < startDate) {
            return res.status(400).json({
                success: false,
                message: 'End date must be on or after start date'
            });
        }

        // Create booking
        const bookingData = {
            tourist_id: req.user.userId,
            tour_guide_id: tour_guide_id,
            destination,
            start_date: startDate,
            end_date: endDate,
            number_of_people,
            total_amount,
            special_requests: special_requests || '',
            language_preference: language_preference || 'Not specified',
            pickup_location: pickup_location || 'Not specified',
            contact_name: contact_name || user.name,
            contact_email: contact_email || user.email,
            contact_phone: contact_phone || user.contact_number || 'Not provided'
        };

        // Add travelers if provided
        if (travelers && Array.isArray(travelers)) {
            bookingData.travelers = travelers;
        }

        console.log('Creating booking with data:', bookingData);
        const booking = new TourBooking(bookingData);

        try {
            await booking.save();
            console.log('Booking saved successfully:', booking.booking_number);
        } catch (saveError) {
            console.error('Error saving booking:', saveError);
            throw saveError;
        }

        console.log('Tour booking created successfully:', booking._id);

        // Create notification for tour guide
        try {
            await createNotification(
                tour_guide_id,
                'booking_request',
                'New Tour Booking Request',
                `You have a new booking request from ${user.name} for ${destination} on ${startDate.toLocaleDateString()}.`,
                booking._id,
                {
                    tourist_name: user.name,
                    destination,
                    start_date: startDate,
                    number_of_people,
                    total_amount
                }
            );
            console.log('✅ Notification sent to tour guide');
        } catch (notifError) {
            console.error('❌ Error creating notification:', notifError);
        }

        // Send notification email to tour guide
        setImmediate(async () => {
            try {
                await sendEmail({
                    to: tourGuide.email,
                    subject: 'New Tour Booking Received',
                    template: 'tour_booking_notification',
                    data: {
                        guide_name: tourGuide.name,
                        tourist_name: user.name,
                        booking_number: booking.booking_number,
                        destination,
                        start_date: startDate.toLocaleDateString(),
                        end_date: endDate.toLocaleDateString(),
                        number_of_people
                    }
                });
            } catch (emailError) {
                console.error('Failed to send notification email:', emailError);
            }
        });

        // Populate and return booking
        const populatedBooking = await TourBooking.findById(booking._id)
            .populate('tourist_id', 'name email contact_number')
            .populate('tour_guide_id', 'name email contact_number profile_picture');

        res.status(201).json({
            success: true,
            message: 'Tour booking created successfully',
            data: { booking: populatedBooking }
        });

    } catch (error) {
        console.error('Create tour booking error:', error);

        if (error.name === 'CastError' && error.kind === 'ObjectId') {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID format provided',
                error: `Invalid ${error.path}: ${error.value}`
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                error: Object.values(error.errors).map(e => e.message).join(', ')
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error creating tour booking',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
        });
    }
};

/**
 * Get all tour bookings for a tourist
 */
export const getTouristBookings = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        const filter = { tourist_id: req.user.userId };
        if (status && status !== 'all') {
            filter.status = status;
        }

        const [bookings, totalCount] = await Promise.all([
            TourBooking.find(filter)
                .populate('tour_guide_id', 'name email contact_number profile_picture average_rating')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            TourBooking.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: {
                bookings,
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
 * Get all tour bookings for a tour guide
 */
export const getGuideBookings = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        const filter = { tour_guide_id: req.user.userId };
        if (status && status !== 'all') {
            filter.status = status;
        }

        const [bookings, totalCount] = await Promise.all([
            TourBooking.find(filter)
                .populate('tourist_id', 'name email contact_number profile_picture')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            TourBooking.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: {
                bookings: bookings || [],
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });
    } catch (error) {
        console.error('Error fetching guide bookings:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};

/**
 * Get tour booking details by ID
 */
export const getBookingDetails = async (req, res) => {
    try {
        const { bookingId } = req.params;

        const booking = await TourBooking.findById(bookingId)
            .populate('tourist_id', 'name email contact_number profile_picture')
            .populate('tour_guide_id', 'name email contact_number profile_picture average_rating');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check authorization
        const isTourist = booking.tourist_id._id.toString() === req.user.userId;
        const isGuide = booking.tour_guide_id._id.toString() === req.user.userId;

        if (!isTourist && !isGuide) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to view this booking'
            });
        }

        res.status(200).json({
            success: true,
            data: { booking }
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
 * Update tour booking status
 */
export const updateBookingStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { status, guide_response } = req.body;

        const booking = await TourBooking.findOne({
            _id: bookingId,
            tour_guide_id: req.user.userId
        }).populate('tourist_id', 'name email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Update status
        booking.status = status;
        if (guide_response) {
            booking.guide_response = guide_response;
            booking.response_date = new Date();
        }

        await booking.save();

        // Send notification email to tourist
        try {
            const guide = await User.findById(req.user.userId);
            await sendEmail({
                to: booking.tourist_id.email,
                subject: `Tour Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
                template: 'tour_booking_status_update',
                data: {
                    tourist_name: booking.tourist_id.name,
                    guide_name: guide.name,
                    booking_number: booking.booking_number,
                    status,
                    guide_response,
                    total_amount: booking.total_amount
                }
            });
        } catch (emailError) {
            console.error('Failed to send notification email:', emailError);
        }

        res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            data: { booking }
        });

    } catch (error) {
        console.error('Update booking status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating booking status',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
        });
    }
};

/**
 * Cancel tour booking
 */
export const cancelBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { cancellation_reason } = req.body;

        const booking = await TourBooking.findById(bookingId)
            .populate('tourist_id', 'name email')
            .populate('tour_guide_id', 'name email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check authorization
        const isTourist = booking.tourist_id._id.toString() === req.user.userId;
        const isGuide = booking.tour_guide_id._id.toString() === req.user.userId;

        if (!isTourist && !isGuide) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to cancel this booking'
            });
        }

        booking.status = 'cancelled';
        booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
        booking.cancelled_at = new Date();
        booking.cancelled_by = req.user.userId;

        await booking.save();

        // Send notification to the other party
        const recipient = isTourist ? booking.tour_guide_id : booking.tourist_id;
        try {
            await sendEmail({
                to: recipient.email,
                subject: 'Tour Booking Cancelled',
                template: 'tour_booking_cancelled',
                data: {
                    recipient_name: recipient.name,
                    booking_number: booking.booking_number,
                    destination: booking.destination,
                    cancellation_reason: booking.cancellation_reason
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

export default {
    createTourBooking,
    getTouristBookings,
    getGuideBookings,
    getBookingDetails,
    updateBookingStatus,
    cancelBooking
};
