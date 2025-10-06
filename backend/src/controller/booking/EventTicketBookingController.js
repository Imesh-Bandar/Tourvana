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
      number_of_tickets,
      ticket_type,
      attendees,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_requirements,
      accessibility_needs,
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

    // Validate event
    const event = await Event.findById(event_id).populate('organizer_id', 'name email contact_number');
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

    // Check if event has enough capacity
    const availableSpots = event.capacity - event.registered_count;
    if (availableSpots < number_of_tickets) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableSpots} tickets available`
      });
    }

    // Check registration deadline
    if (event.registration_deadline && new Date(event.registration_deadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline has passed'
      });
    }

    // Validate attendees count
    if (attendees && attendees.length !== number_of_tickets) {
      return res.status(400).json({
        success: false,
        message: 'Number of attendees must match number of tickets'
      });
    }

    // Create booking
    const booking = new EventTicketBooking({
      tourist_id: req.user.userId,
      event_id,
      event_manager_id: event.organizer_id._id,
      event_title: event.title,
      event_date: event.event_date,
      event_location: event.location,
      event_category: event.category,
      number_of_tickets: number_of_tickets || 1,
      ticket_type: ticket_type || 'regular',
      attendees: attendees || [],
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_requirements,
      accessibility_needs,
      ticket_price: event.price,
      service_fee: service_fee || 0,
      tax: tax || 0,
      discount: discount || 0
    });

    booking.calculateTotal();
    await booking.save();

    // Update event registered count
    event.registered_count += number_of_tickets;
    await event.save();

    // Send notification email to event manager
    try {
      await sendEmail({
        to: event.organizer_id.email,
        subject: 'New Event Ticket Booking',
        template: 'booking_request',
        data: {
          provider_name: event.organizer_id.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number,
          confirmation_code: booking.confirmation_code,
          event_title: event.title,
          number_of_tickets,
          event_date: new Date(event.event_date).toLocaleDateString(),
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Send confirmation to tourist
    try {
      await sendEmail({
        to: contact_email,
        subject: 'Event Ticket Booking Confirmation',
        template: 'ticket_booking_confirmation',
        data: {
          tourist_name: contact_name,
          booking_number: booking.booking_number,
          confirmation_code: booking.confirmation_code,
          event_title: event.title,
          event_date: new Date(event.event_date).toLocaleDateString(),
          event_location: event.location,
          number_of_tickets,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    // Populate booking
    const populatedBooking = await EventTicketBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_manager_id', 'name email contact_number')
      .populate('event_id', 'title description location event_date image_url');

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
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { tourist_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      EventTicketBooking.find(filter)
        .populate('event_manager_id', 'name email contact_number profile_picture')
        .populate('event_id', 'title description location event_date image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      EventTicketBooking.countDocuments(filter)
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
    console.error('Get tourist event ticket bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all event ticket bookings for an event manager
 */
export const getEventManagerTicketBookings = async (req, res) => {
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
      EventTicketBooking.find(filter)
        .populate('tourist_id', 'name email contact_number profile_picture')
        .populate('event_id', 'title description location event_date image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      EventTicketBooking.countDocuments(filter)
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
    console.error('Get event manager ticket bookings error:', error);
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
      .populate('event_id');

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
          manager_response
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
    booking.payment_status = 'paid';

    await booking.save();

    // Send notification to tourist
    try {
      const eventManager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Event Ticket Booking Confirmed',
        template: 'booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: eventManager.name,
          booking_number: booking.booking_number,
          confirmation_code: booking.confirmation_code,
          event_title: booking.event_title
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
    }).populate('tourist_id', 'name email').populate('event_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be rejected'
      });
    }

    booking.status = 'rejected';
    booking.manager_response = manager_response || 'Booking not available';
    booking.response_date = new Date();
    booking.rejected_at = new Date();

    await booking.save();

    // Update event registered count
    const event = await Event.findById(booking.event_id);
    if (event) {
      event.registered_count = Math.max(0, event.registered_count - booking.number_of_tickets);
      await event.save();
    }

    // Send notification to tourist
    try {
      const eventManager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Event Ticket Booking Update',
        template: 'booking_rejected',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: eventManager.name,
          booking_number: booking.booking_number,
          manager_response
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
 * Check-in attendee at event
 */
export const checkInEventTicket = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { confirmation_code } = req.body;

    const booking = await EventTicketBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId,
      status: { $in: ['confirmed', 'accepted'] }
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or not eligible for check-in'
      });
    }

    // Verify confirmation code if provided
    if (confirmation_code && booking.confirmation_code !== confirmation_code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid confirmation code'
      });
    }

    if (booking.checked_in) {
      return res.status(400).json({
        success: false,
        message: 'Already checked in'
      });
    }

    booking.status = 'checked_in';
    booking.checked_in = true;
    booking.check_in_time = new Date();
    booking.checked_in_at = new Date();
    booking.checked_in_by = req.user.userId;

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-in successful',
      data: { booking }
    });

  } catch (error) {
    console.error('Check-in event ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Check-in failed'
    });
  }
};

/**
 * Cancel a booking (tourist or event manager)
 */
export const cancelEventTicketBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await EventTicketBooking.findById(bookingId)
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
    const isEventManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isEventManager) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled'
      });
    }

    // Calculate cancellation charges
    const { charges, refund } = booking.calculateCancellationCharges();

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;

    await booking.save();

    // Update event registered count
    const event = await Event.findById(booking.event_id);
    if (event) {
      event.registered_count = Math.max(0, event.registered_count - booking.number_of_tickets);
      await event.save();
    }

    // Send notification to the other party
    const recipient = isTourist ? booking.event_manager_id : booking.tourist_id;
    const cancelledBy = isTourist ? booking.tourist_id.name : booking.event_manager_id.name;

    try {
      await sendEmail({
        to: recipient.email,
        subject: 'Event Ticket Booking Cancelled',
        template: 'booking_cancelled',
        data: {
          recipient_name: recipient.name,
          cancelled_by: cancelledBy,
          booking_number: booking.booking_number,
          cancellation_reason: booking.cancellation_reason,
          cancellation_charges: charges,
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
  getEventManagerTicketBookings,
  getEventTicketBookingDetails,
  acceptEventTicketBooking,
  confirmEventTicketBooking,
  rejectEventTicketBooking,
  checkInEventTicket,
  cancelEventTicketBooking
};
