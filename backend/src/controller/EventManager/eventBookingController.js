import EventBooking from '../../models/Booking/EventBooking.model.js';
import Event from '../../models/Events/Event.Model.js';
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
      ticket_type,
      special_requests,
      dietary_requirements,
      accessibility_requirements,
      booking_fee,
      tax,
      discount
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId || req.user.id || req.user._id);
    
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create bookings'
      });
    }

    // Validate event
    const event = await Event.findById(event_id);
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

    // Check event capacity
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
        message: 'Cannot book past events'
      });
    }

    // Validate event manager
    const eventManager = await User.findById(event.manager_id);
    if (!eventManager || eventManager.primary_role !== 'event_manager') {
      return res.status(404).json({
        success: false,
        message: 'Event manager not found'
      });
    }

    // Calculate pricing
    const price_per_ticket = parseFloat(event.price);
    const subtotal = price_per_ticket * number_of_tickets;
    const total_amount = subtotal + (booking_fee || 0) + (tax || 0) - (discount || 0);

    // Create booking
    const booking = new EventBooking({
      tourist_id: req.user.userId,
      event_id,
      event_manager_id: event.manager_id,
      number_of_tickets,
      attendees: attendees || [],
      contact_name,
      contact_email,
      contact_phone,
      ticket_type: ticket_type || 'general',
      special_requests: special_requests || '',
      dietary_requirements: dietary_requirements || [],
      accessibility_requirements: accessibility_requirements || [],
      price_per_ticket,
      subtotal,
      booking_fee: booking_fee || 0,
      tax: tax || 0,
      discount: discount || 0,
      total_amount
    });

    await booking.save();

    // Update event registered count
    event.registered_count += number_of_tickets;
    await event.save();

    // Send notification email to event manager
    try {
      await sendEmail({
        to: eventManager.email,
        subject: 'New Event Booking Received',
        template: 'event_booking_notification',
        data: {
          manager_name: eventManager.name,
          tourist_name: tourist.name,
          event_title: event.title,
          booking_number: booking.booking_number,
          number_of_tickets,
          event_date: event.event_date.toLocaleDateString(),
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    // Send confirmation email to tourist
    try {
      await sendEmail({
        to: contact_email,
        subject: 'Event Booking Confirmation',
        template: 'event_booking_confirmation',
        data: {
          tourist_name: contact_name,
          event_title: event.title,
          booking_number: booking.booking_number,
          ticket_numbers: booking.ticket_numbers,
          event_date: event.event_date.toLocaleDateString(),
          event_time: event.start_time,
          location: event.location,
          number_of_tickets,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await EventBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_id')
      .populate('event_manager_id', 'name email contact_number');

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
        .populate('event_id')
        .populate('event_manager_id', 'name email contact_number profile_picture roles')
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
 * Get all event bookings for an event manager
 */
export const getManagerEventBookings = async (req, res) => {
  try {
    const { status, event_id, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { event_manager_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (event_id) {
      filter.event_id = event_id;
    }

    const [bookings, totalCount] = await Promise.all([
      EventBooking.find(filter)
        .populate('tourist_id', 'name email contact_number profile_picture')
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
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('event_id')
      .populate('event_manager_id', 'name email contact_number profile_picture roles');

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
    }).populate('tourist_id', 'name email')
      .populate('event_id');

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

    // If rejected or cancelled, update event capacity
    if ((status === 'rejected' || status === 'cancelled') && booking.event_id) {
      const event = await Event.findById(booking.event_id);
      if (event) {
        event.registered_count = Math.max(0, event.registered_count - booking.number_of_tickets);
        await event.save();
      }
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
          event_title: booking.event_id.title,
          booking_number: booking.booking_number,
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
 * Cancel event booking
 */
export const cancelEventBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await EventBooking.findById(bookingId)
      .populate('tourist_id', 'name email')
      .populate('event_id')
      .populate('event_manager_id', 'name email');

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
        message: 'This booking cannot be cancelled'
      });
    }

    // Calculate refund
    const refundAmount = booking.calculateRefund(booking.event_id.event_date);

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;
    booking.refund_amount = refundAmount;

    await booking.save();

    // Update event capacity
    if (booking.event_id) {
      const event = await Event.findById(booking.event_id);
      if (event) {
        event.registered_count = Math.max(0, event.registered_count - booking.number_of_tickets);
        await event.save();
      }
    }

    // Send notification to the other party
    const recipient = isTourist ? booking.event_manager_id : booking.tourist_id;
    try {
      await sendEmail({
        to: recipient.email,
        subject: 'Event Booking Cancelled',
        template: 'event_booking_cancelled',
        data: {
          recipient_name: recipient.name,
          event_title: booking.event_id.title,
          booking_number: booking.booking_number,
          cancellation_reason: booking.cancellation_reason,
          refund_amount: refundAmount
        }
      });
    } catch (emailError) {
      console.error('Failed to send cancellation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking, refund_amount: refundAmount }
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
 * Check-in to event
 */
export const checkInEvent = async (req, res) => {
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

    booking.checked_in = true;
    booking.check_in_time = new Date();
    booking.status = 'checked_in';

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-in successful',
      data: { booking }
    });

  } catch (error) {
    console.error('Check-in event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Check-in failed'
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

    if (booking.status !== 'completed') {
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
  cancelEventBooking,
  checkInEvent,
  addEventBookingReview
};