import EventTicketBooking from '../../models/Booking/EventTicketBooking.model.js';
import Event from '../../models/EventManager/Event.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new event ticket booking
 */
export const createEventTicketBooking = async (req, res) => {
  try {
    const {
      event_id,
      event_manager_id,
      number_of_tickets,
      ticket_type,
      attendees,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_requirements,
      accessibility_needs,
      ticket_price,
      service_fee,
      tax,
      discount
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found'
      });
    }

    // Validate event manager
    const eventManager = await User.findById(event_manager_id);
    if (!eventManager || eventManager.primary_role !== 'event_manager') {
      return res.status(404).json({
        success: false,
        message: 'Event manager not found'
      });
    }

    // Validate event
    const event = await Event.findById(event_id);
    if (!event || event.manager_id.toString() !== event_manager_id) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or does not belong to this event manager'
      });
    }

    // Check event availability
    const eventDate = new Date(event.event_date);
    if (eventDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book tickets for past events'
      });
    }

    // Create booking
    const booking = new EventTicketBooking({
      tourist_id: req.user.userId,
      event_id,
      event_manager_id,
      event_title: event.title,
      event_date: event.event_date,
      event_location: event.location,
      event_category: event.category,
      number_of_tickets,
      ticket_type: ticket_type || 'regular',
      attendees,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_requirements,
      accessibility_needs,
      ticket_price,
      subtotal: ticket_price * number_of_tickets,
      service_fee: service_fee || 0,
      tax: tax || 0,
      discount: discount || 0
    });

    booking.calculateTotal();
    await booking.save();

    // Send notification email to event manager
    try {
      await sendEmail({
        to: eventManager.email,
        subject: 'New Event Ticket Booking',
        template: 'booking_request',
        data: {
          provider_name: eventManager.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number,
          event_title: event.title,
          event_date: new Date(event.event_date).toLocaleDateString(),
          number_of_tickets,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Populate booking
    const populatedBooking = await EventTicketBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_manager_id', 'name email contact_number')
      .populate('event_id', 'title description location event_date');

    res.status(201).json({
      success: true,
      message: 'Event ticket booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create event ticket booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all event ticket bookings for a tourist
 */
export const getTouristEventTicketBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const query = { tourist_id: req.user.userId };
    if (status && status !== 'all') {
      query.status = status;
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const bookings = await EventTicketBooking.find(query)
      .populate('event_manager_id', 'name email contact_number profile_picture')
      .populate('event_id', 'title description location event_date image_url')
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean();

    const totalCount = await EventTicketBooking.countDocuments(query);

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
    console.error('Get tourist event ticket bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all event ticket bookings for a provider (event manager)
 */
export const getProviderEventTicketBookings = async (req, res) => {
  try {
    const { status, event_id, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const query = { event_manager_id: req.user.userId };
    if (status && status !== 'all') {
      query.status = status;
    }
    if (event_id) {
      query.event_id = event_id;
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const bookings = await EventTicketBooking.find(query)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('event_id', 'title description location event_date')
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean();

    const totalCount = await EventTicketBooking.countDocuments(query);

    // Get status counts for dashboard
    const statusCounts = await EventTicketBooking.aggregate([
      { $match: { event_manager_id: req.user.userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const statusStats = statusCounts.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: {
        bookings,
        statusStats,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get provider event ticket bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get booking details by ID
 */
export const getEventTicketBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await EventTicketBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('event_manager_id', 'name email contact_number profile_picture')
      .populate('event_id', 'title description location event_date image_url');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isEventManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isEventManager) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: { booking }
    });

  } catch (error) {
    console.error('Get event ticket booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Event manager accepts a booking
 */
export const acceptEventTicketBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { manager_response } = req.body;

    const booking = await EventTicketBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be accepted'
      });
    }

    booking.status = 'accepted';
    booking.manager_response = manager_response || '';
    booking.response_date = new Date();
    booking.accepted_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const eventManager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Event Ticket Booking Accepted',
        template: 'booking_accepted',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: eventManager.name,
          booking_number: booking.booking_number,
          confirmation_code: booking.confirmation_code,
          event_title: booking.event_title,
          event_date: new Date(booking.event_date).toLocaleDateString()
        }
      });
    } catch (emailError) {
      console.error('Failed to send acceptance email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking accepted successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Accept event ticket booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Accept failed'
    });
  }
};

/**
 * Event manager confirms a booking
 */
export const confirmEventTicketBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { manager_response } = req.body;

    const booking = await EventTicketBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId,
      status: { $in: ['pending', 'accepted'] }
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be confirmed'
      });
    }

    booking.status = 'confirmed';
    booking.manager_response = manager_response || booking.manager_response;
    booking.confirmed_at = new Date();

    await booking.save();

    // Send notification to tourist with ticket details
    try {
      const eventManager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Event Ticket Booking Confirmed - Your Tickets',
        template: 'booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: eventManager.name,
          booking_number: booking.booking_number,
          confirmation_code: booking.confirmation_code,
          event_title: booking.event_title,
          event_date: new Date(booking.event_date).toLocaleDateString(),
          event_location: booking.event_location,
          number_of_tickets: booking.number_of_tickets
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
    console.error('Confirm event ticket booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Confirm failed'
    });
  }
};

/**
 * Event manager rejects a booking
 */
export const rejectEventTicketBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { manager_response } = req.body;

    const booking = await EventTicketBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be rejected'
      });
    }

    booking.status = 'rejected';
    booking.manager_response = manager_response || 'Sorry, tickets are not available.';
    booking.response_date = new Date();
    booking.rejected_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const eventManager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Event Ticket Booking Declined',
        template: 'booking_rejected',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: eventManager.name,
          booking_number: booking.booking_number,
          manager_response: booking.manager_response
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
    console.error('Reject event ticket booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Reject failed'
    });
  }
};

/**
 * Check-in for event
 */
export const checkInEventTicketBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await EventTicketBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId,
      status: 'confirmed'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be checked in'
      });
    }

    booking.status = 'checked_in';
    booking.checked_in = true;
    booking.check_in_time = new Date();
    booking.checked_in_by = req.user.userId;
    booking.checked_in_at = new Date();

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-in successful',
      data: { booking }
    });

  } catch (error) {
    console.error('Check-in event ticket booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during check-in',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Check-in failed'
    });
  }
};

/**
 * Update booking status (completed, no_show)
 */
export const updateEventTicketBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const validStatuses = ['completed', 'no_show'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const booking = await EventTicketBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.status = status;
    if (status === 'completed') {
      booking.completed_at = new Date();
    }

    await booking.save();

    res.status(200).json({
      success: true,
      message: `Booking marked as ${status}`,
      data: { booking }
    });

  } catch (error) {
    console.error('Update event ticket booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Cancel a booking
 */
export const cancelEventTicketBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await EventTicketBooking.findById(bookingId)
      .populate('tourist_id', 'name email')
      .populate('event_manager_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isEventManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isEventManager) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled. It may be too close to the event date or already completed.'
      });
    }

    // Calculate cancellation charges and refund
    const { charges, refund } = booking.calculateCancellationCharges();

    // Update booking status
    booking.status = 'cancelled';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;
    booking.cancellation_reason = cancellation_reason || 'No reason provided';

    await booking.save();

    // Send notifications
    try {
      const cancelledBy = isTourist ? 'tourist' : 'event manager';
      const otherParty = isTourist ? booking.event_manager_id : booking.tourist_id;
      const cancellerName = isTourist ? booking.tourist_id.name : booking.event_manager_id.name;
      
      await sendEmail({
        to: otherParty.email,
        subject: 'Event Ticket Booking Cancelled',
        template: 'booking_cancelled',
        data: {
          recipient_name: otherParty.name,
          canceller_name: cancellerName,
          cancelled_by: cancelledBy,
          booking_number: booking.booking_number,
          event_title: booking.event_title,
          cancellation_reason: booking.cancellation_reason,
          refund_amount: refund
        }
      });
    } catch (emailError) {
      console.error('Failed to send cancellation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: {
        booking,
        cancellation_charges: charges,
        refund_amount: refund
      }
    });

  } catch (error) {
    console.error('Cancel event ticket booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

export default {
  createEventTicketBooking,
  getTouristEventTicketBookings,
  getProviderEventTicketBookings,
  getEventTicketBookingDetails,
  acceptEventTicketBooking,
  confirmEventTicketBooking,
  rejectEventTicketBooking,
  checkInEventTicketBooking,
  updateEventTicketBookingStatus,
  cancelEventTicketBooking
};