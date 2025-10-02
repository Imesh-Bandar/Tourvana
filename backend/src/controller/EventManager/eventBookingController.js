import EventBooking from '../../models/Booking/EventBooking.model.js';
import Event from '../../models/EventManager/Event.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new event booking
 */
export const createEventBooking = async (req, res) => {
  try {
    const {
      event_id,
      number_of_tickets,
      attendees,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_requirements,
      accessibility_needs
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create event bookings'
      });
    }

    // Validate event
    const event = await Event.findById(event_id).populate('organizer_id');
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (!event.is_active) {
      return res.status(400).json({
        success: false,
        message: 'Event is not active'
      });
    }

    // Check availability
    const availableTickets = event.capacity - event.registered_count;
    if (number_of_tickets > availableTickets) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableTickets} tickets available`
      });
    }

    // Check if event is in the future
    if (new Date(event.event_date) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book tickets for past events'
      });
    }

    // Calculate total amount
    const ticket_price = event.price || 0;
    const total_amount = ticket_price * number_of_tickets;

    // Create booking
    const booking = new EventBooking({
      tourist_id: req.user.userId,
      event_id,
      event_manager_id: event.organizer_id._id,
      number_of_tickets,
      attendees: attendees || [],
      contact_name,
      contact_email,
      contact_phone,
      special_requests: special_requests || '',
      dietary_requirements: dietary_requirements || [],
      accessibility_needs: accessibility_needs || [],
      ticket_price,
      total_amount
    });

    await booking.save();

    // Update event registered count
    event.registered_count += number_of_tickets;
    await event.save();

    // Send confirmation email to tourist
    try {
      await sendEmail({
        to: contact_email,
        subject: 'Event Booking Confirmation',
        template: 'event_booking_confirmation',
        data: {
          tourist_name: contact_name,
          event_title: event.title,
          confirmation_code: booking.confirmation_code,
          event_date: event.event_date.toLocaleDateString(),
          event_time: event.start_time.toLocaleTimeString(),
          location: event.location,
          number_of_tickets,
          total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await EventBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_id', 'title event_date start_time location')
      .populate('event_manager_id', 'name email');

    res.status(201).json({
      success: true,
      message: 'Event booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create event booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating event booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all event bookings for a tourist
 */
export const getTouristEventBookings = async (req, res) => {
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
      EventBooking.find(filter)
        .populate('event_manager_id', 'name email contact_number roles')
        .populate('event_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      EventBooking.countDocuments(filter)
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
    console.error('Get tourist event bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all event bookings for a manager
 */
export const getManagerEventBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { event_manager_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      EventBooking.find(filter)
        .populate('tourist_id', 'name email contact_number')
        .populate('event_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      EventBooking.countDocuments(filter)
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
    console.error('Get manager event bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get event booking details by ID
 */
export const getEventBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await EventBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_manager_id', 'name email contact_number roles')
      .populate('event_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isManager) {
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
    console.error('Get event booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Update event booking status (Manager)
 */
export const updateEventBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, manager_response } = req.body;

    const booking = await EventBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Update status
    booking.status = status;
    if (manager_response) {
      booking.manager_response = manager_response;
      booking.response_date = new Date();
    }

    await booking.save();

    // Send notification email to tourist
    try {
      const manager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: `Event Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        template: 'event_booking_status_update',
        data: {
          tourist_name: booking.tourist_id.name,
          manager_name: manager.name,
          booking_id: booking.booking_id,
          status,
          manager_response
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
    console.error('Update event booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Check-in to event
 */
export const checkInToEvent = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await EventBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Only confirmed bookings can be checked in'
      });
    }

    booking.status = 'checked_in';
    booking.checked_in_at = new Date();
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-in successful',
      data: { booking }
    });

  } catch (error) {
    console.error('Event check-in error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Check-in failed'
    });
  }
};

/**
 * Cancel event booking
 */
export const cancelEventBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await EventBooking.findById(bookingId)
      .populate('tourist_id', 'name email')
      .populate('event_manager_id', 'name email')
      .populate('event_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking'
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled (event is too soon or already started)'
      });
    }

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;

    await booking.save();

    // Update event registered count
    const event = await Event.findById(booking.event_id);
    if (event) {
      event.registered_count -= booking.number_of_tickets;
      await event.save();
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Cancel event booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

/**
 * Add review to event booking
 */
export const addEventBookingReview = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { rating, review } = req.body;

    const booking = await EventBooking.findOne({
      _id: bookingId,
      tourist_id: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'completed' && booking.status !== 'checked_in') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed events'
      });
    }

    booking.rating = rating;
    booking.review = review;
    booking.review_date = new Date();

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Review added successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Add event booking review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Review failed'
    });
  }
};

export default {
  createEventBooking,
  getTouristEventBookings,
  getManagerEventBookings,
  getEventBookingDetails,
  updateEventBookingStatus,
  checkInToEvent,
  cancelEventBooking,
  addEventBookingReview
};