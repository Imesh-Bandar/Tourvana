import EventBooking from '../../models/Booking/EventBooking.model.js';
import Event from '../../models/Events/Event.Model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail as sendNotificationEmail } from '../../mail/email.js';
import { createBookingNotification } from '../../utils/notificationHelper.js';

/**
 * Create a new event booking
 * 
 * This function:
 * 1. Validates the tourist and event
 * 2. Checks event capacity and availability
 * 3. Validates attendees information
 * 4. Creates the event booking
 * 5. Updates event registered count
 * 6. Sends notifications to the event manager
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
    const event = await Event.findById(event_id).populate('manager_id');
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (!event.is_active) {
      return res.status(400).json({
        success: false,
        message: 'Event is not available for booking'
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

    // Check event date
    const eventDate = new Date(event.event_date);
    const now = new Date();
    if (eventDate <= now) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book tickets for past events'
      });
    }

    // Validate attendees
    if (attendees && attendees.length !== number_of_tickets) {
      return res.status(400).json({
        success: false,
        message: 'Number of attendees must match number of tickets'
      });
    }

    // Calculate total amount
    const totalAmount = event.price * number_of_tickets;

    // Create event booking
    const eventBooking = new EventBooking({
      tourist_id: req.user.userId,
      event_manager_id: event.manager_id._id,
      event_id,
      number_of_tickets,
      ticket_price: event.price,
      total_amount: totalAmount,
      attendees: attendees || [{ 
        name: contact_name, 
        email: contact_email,
        age: null,
        special_requirements: ''
      }],
      contact_name,
      contact_email,
      contact_phone,
      special_requests: special_requests || '',
      dietary_requirements: dietary_requirements || [],
      accessibility_needs: accessibility_needs || []
    });

    await eventBooking.save();

    // Update event registered count
    event.registered_count += number_of_tickets;
    await event.save();

    // Send in-app notification to event manager
    try {
      await createBookingNotification({
        provider_id: event.manager_id._id,
        tourist_id: req.user.userId,
        tourist_name: tourist.name,
        booking_id: eventBooking._id,
        booking_type: 'event',
        total_amount: totalAmount,
        service_name: `${event.title} (${number_of_tickets} tickets)`
      });
    } catch (notificationError) {
      console.error('Failed to create in-app notification:', notificationError);
    }

    // Send email notification to event manager
    try {
      await sendNotificationEmail({
        to: event.manager_id.email,
        subject: 'New Event Booking',
        template: 'event_booking_notification',
        data: {
          manager_name: event.manager_id.name,
          tourist_name: tourist.name,
          event_title: event.title,
          booking_id: eventBooking.booking_id,
          number_of_tickets,
          total_amount: totalAmount,
          event_date: eventDate.toLocaleDateString()
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification email:', emailError);
    }

    // Populate the response
    const populatedBooking = await EventBooking.findById(eventBooking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_manager_id', 'name email contact_number')
      .populate('event_id', 'title description event_date start_time end_time location');

    res.status(201).json({
      success: true,
      message: 'Event booking created successfully',
      data: {
        booking_id: eventBooking.booking_id,
        booking: populatedBooking,
        ticket_numbers: eventBooking.ticket_numbers
      }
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
 * Get tourist's event bookings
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
        .populate('event_id', 'title description event_date start_time end_time location category image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      EventBooking.countDocuments(filter)
    ]);

    // Add can_cancel flag to each booking
    const formattedBookings = bookings.map(booking => ({
      ...booking.toObject(),
      can_cancel: booking.canBeCancelled()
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
    console.error('Get tourist event bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching event bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get event manager's bookings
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
        .populate('event_id', 'title description event_date start_time end_time location')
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
      message: 'Error fetching event bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Confirm event booking (Manager only)
 */
export const confirmEventBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { manager_response } = req.body;

    const booking = await EventBooking.findOne({
      _id: bookingId,
      event_manager_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email').populate('event_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be confirmed'
      });
    }

    // Update booking
    booking.status = 'confirmed';
    booking.manager_response = manager_response || '';
    booking.confirmed_at = new Date();

    await booking.save();

    // Send confirmation email to tourist
    try {
      const manager = await User.findById(req.user.userId);
      await sendNotificationEmail({
        to: booking.tourist_id.email,
        subject: 'Event Booking Confirmed',
        template: 'event_booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          manager_name: manager.name,
          event_title: booking.event_id.title,
          booking_id: booking.booking_id,
          ticket_numbers: booking.ticket_numbers,
          event_date: booking.event_id.event_date.toLocaleDateString(),
          manager_response
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Event booking confirmed successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Confirm event booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Confirmation failed'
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
        message: 'Event booking not found'
      });
    }

    // Check if user can cancel this booking
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled (less than 24 hours until event)'
      });
    }

    // Update booking
    booking.status = 'cancelled';
    booking.cancelled_at = new Date();
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';

    await booking.save();

    // Update event registered count
    const event = await Event.findById(booking.event_id);
    if (event) {
      event.registered_count -= booking.number_of_tickets;
      await event.save();
    }

    res.status(200).json({
      success: true,
      message: 'Event booking cancelled successfully',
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
 * Get event booking details
 */
export const getEventBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await EventBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number')
      .populate('event_manager_id', 'name email contact_number roles')
      .populate('event_id', 'title description event_date start_time end_time location category image_url price');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Event booking not found'
      });
    }

    // Check if user has access to this booking
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.event_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking'
      });
    }

    // Add can_cancel flag
    const formattedBooking = {
      ...booking.toObject(),
      can_cancel: booking.canBeCancelled()
    };

    res.status(200).json({
      success: true,
      data: { booking: formattedBooking }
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
 * Check-in to event
 */
export const checkInToEvent = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await EventBooking.findOne({
      _id: bookingId,
      status: 'confirmed'
    }).populate('event_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Confirmed booking not found'
      });
    }

    if (booking.checked_in) {
      return res.status(400).json({
        success: false,
        message: 'Already checked in'
      });
    }

    // Check if event is today
    const eventDate = new Date(booking.event_id.event_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);

    if (eventDate.getTime() !== today.getTime()) {
      return res.status(400).json({
        success: false,
        message: 'Check-in only available on event day'
      });
    }

    // Update booking
    booking.checked_in = true;
    booking.check_in_time = new Date();
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Checked in successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Check-in failed'
    });
  }
};

export default {
  createEventBooking,
  getTouristEventBookings,
  getManagerEventBookings,
  confirmEventBooking,
  cancelEventBooking,
  getEventBookingDetails,
  checkInToEvent
};