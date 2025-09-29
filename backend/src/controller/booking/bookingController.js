import Booking from '../../models/Booking/Booking.model.js';
import User from '../../models/Auth/User.Model.js';
import Event from '../../models/Events/Event.Model.js';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import mongoose from 'mongoose';

/**
 * Create a new booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createBooking = async (req, res) => {
    try {
        const { service_type, service_provider_id, service_item_id, booking_details, special_requests } = req.body;
        const tourist_id = req.user.id;

        // Validate required fields
        if (!service_type || !service_provider_id || !service_item_id || !booking_details) {
            return res.status(400).json({
                success: false,
                message: 'Service type, provider ID, item ID, and booking details are required'
            });
        }

        // Verify service provider exists and is approved
        const serviceProvider = await User.findById(service_provider_id);
        if (!serviceProvider || !serviceProvider.is_active) {
            return res.status(404).json({
                success: false,
                message: 'Service provider not found or inactive'
            });
        }

        // Verify service provider approval status
        const approvalField = `roles.${service_type === 'food' ? 'food_provider' : 
                              service_type === 'event' ? 'event_manager' :
                              service_type === 'hotel' ? 'hotel_manager' : 'tour_guide'}.approval_status`;
        
        if (serviceProvider.get(approvalField) !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Service provider is not approved'
            });
        }

        // Validate service item exists and is available
        let serviceItem;
        switch (service_type) {
            case 'food':
                serviceItem = await FoodItem.findById(service_item_id);
                if (!serviceItem || !serviceItem.is_available) {
                    return res.status(404).json({
                        success: false,
                        message: 'Food item not found or unavailable'
                    });
                }
                break;
            case 'event':
                serviceItem = await Event.findById(service_item_id);
                if (!serviceItem || !serviceItem.is_active) {
                    return res.status(404).json({
                        success: false,
                        message: 'Event not found or inactive'
                    });
                }
                break;
            case 'hotel':
                serviceItem = await Room.findById(service_item_id);
                if (!serviceItem || !serviceItem.is_available) {
                    return res.status(404).json({
                        success: false,
                        message: 'Room not found or unavailable'
                    });
                }
                break;
            case 'tour_guide':
                // For tour guides, the service_item_id is the tour guide's user ID
                if (service_item_id !== service_provider_id) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid tour guide service item'
                    });
                }
                serviceItem = { _id: service_provider_id }; // Placeholder
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid service type'
                });
        }

        // Calculate pricing based on service type
        let pricing = { base_amount: 0, tax_amount: 0, service_fee: 0, total_amount: 0 };

        switch (service_type) {
            case 'food':
                const foodItems = booking_details.food_items || [];
                pricing.base_amount = foodItems.reduce((total, item) => total + (item.price * item.quantity), 0);
                break;
            case 'event':
                pricing.base_amount = serviceItem.price * (booking_details.number_of_tickets || 1);
                break;
            case 'hotel':
                const nights = Math.ceil((new Date(booking_details.check_out_date) - new Date(booking_details.check_in_date)) / (1000 * 60 * 60 * 24));
                pricing.base_amount = serviceItem.price_per_night * nights * (booking_details.number_of_guests || 1);
                break;
            case 'tour_guide':
                const hourlyRate = serviceProvider.roles.tour_guide.hourly_rate || 0;
                pricing.base_amount = hourlyRate * (booking_details.duration_hours || 4) * (booking_details.number_of_people || 1);
                break;
        }

        // Calculate tax and service fee (example: 10% tax, 5% service fee)
        pricing.tax_amount = pricing.base_amount * 0.10;
        pricing.service_fee = pricing.base_amount * 0.05;
        pricing.total_amount = pricing.base_amount + pricing.tax_amount + pricing.service_fee;

        // Create booking
        const booking = new Booking({
            tourist_id,
            service_type,
            service_provider_id,
            service_item_id,
            booking_details,
            pricing,
            special_requests
        });

        await booking.save();

        // Populate booking with related data
        const populatedBooking = await Booking.findById(booking._id)
            .populate('tourist_id', 'name email contact_number')
            .populate('service_provider_id', 'name email profile_picture');

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: populatedBooking
        });

    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating booking',
            error: error.message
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
        const tourist_id = req.user.id;
        const { status, service_type, page = 1, limit = 10 } = req.query;

        const query = { tourist_id };

        if (status) {
            query.booking_status = status;
        }

        if (service_type) {
            query.service_type = service_type;
        }

        const skip = (page - 1) * limit;

        const bookings = await Booking.find(query)
            .populate('service_provider_id', 'name email profile_picture')
            .populate('service_item_id')
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalCount = await Booking.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                bookings,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(totalCount / limit),
                    total_count: totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get tourist bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};

/**
 * Get bookings for a service provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProviderBookings = async (req, res) => {
    try {
        const service_provider_id = req.user.id;
        const { status, service_type, page = 1, limit = 10 } = req.query;

        const query = { service_provider_id };

        if (status) {
            query.booking_status = status;
        }

        if (service_type) {
            query.service_type = service_type;
        }

        const skip = (page - 1) * limit;

        const bookings = await Booking.find(query)
            .populate('tourist_id', 'name email contact_number')
            .populate('service_item_id')
            .sort({ created_at: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalCount = await Booking.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                bookings,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(totalCount / limit),
                    total_count: totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get provider bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};

/**
 * Update booking status
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const updateBookingStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { status, notes } = req.body;
        const user_id = req.user.id;

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user has permission to update this booking
        const isTourist = booking.tourist_id.toString() === user_id;
        const isProvider = booking.service_provider_id.toString() === user_id;

        if (!isTourist && !isProvider) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this booking'
            });
        }

        // Update booking status
        booking.booking_status = status;
        if (notes) {
            booking.notes = notes;
        }

        // Add cancellation details if cancelled
        if (status === 'cancelled') {
            booking.cancellation_details = {
                cancelled_by: isTourist ? 'tourist' : 'provider',
                cancellation_reason: req.body.cancellation_reason || 'No reason provided',
                cancellation_date: new Date()
            };
        }

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            data: booking
        });

    } catch (error) {
        console.error('Update booking status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating booking status',
            error: error.message
        });
    }
};

/**
 * Get booking details
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getBookingDetails = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const user_id = req.user.id;

        const booking = await Booking.findById(bookingId)
            .populate('tourist_id', 'name email contact_number')
            .populate('service_provider_id', 'name email profile_picture');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user has permission to view this booking
        const isTourist = booking.tourist_id._id.toString() === user_id;
        const isProvider = booking.service_provider_id._id.toString() === user_id;

        if (!isTourist && !isProvider) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this booking'
            });
        }

        res.status(200).json({
            success: true,
            data: booking
        });

    } catch (error) {
        console.error('Get booking details error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching booking details',
            error: error.message
        });
    }
};

/**
 * Cancel booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const cancelBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { cancellation_reason } = req.body;
        const user_id = req.user.id;

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if user has permission to cancel this booking
        const isTourist = booking.tourist_id.toString() === user_id;
        const isProvider = booking.service_provider_id.toString() === user_id;

        if (!isTourist && !isProvider) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this booking'
            });
        }

        // Check if booking can be cancelled
        if (!booking.canBeCancelled()) {
            return res.status(400).json({
                success: false,
                message: 'Booking cannot be cancelled less than 24 hours before the service'
            });
        }

        // Update booking status
        booking.booking_status = 'cancelled';
        booking.cancellation_details = {
            cancelled_by: isTourist ? 'tourist' : 'provider',
            cancellation_reason: cancellation_reason || 'No reason provided',
            cancellation_date: new Date()
        };

        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: booking
        });

    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error cancelling booking',
            error: error.message
        });
    }
};