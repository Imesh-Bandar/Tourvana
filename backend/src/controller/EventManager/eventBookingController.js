import EventBookingModel from '../../models/EventManager/EventBookingModel.js';
import EventModel from '../../models/EventManager/EventModel.js';
import mongoose from 'mongoose';

/**
 * @desc    Create a new event booking
 * @route   POST /api/v1/event-bookings
 * @access  Private (Tourist only)
 */
export const createBooking = async (req, res) => {
  try {
    const {
      event_id,
      number_of_tickets,
      ticket_type = 'standard',
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      attendees = []
    } = req.body;
    
    // Validate event existence
    const event = await EventModel.findById(event_id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    // Check if event is active and public
    if (event.status !== 'active' || !event.is_public) {
      return res.status(400).json({
        success: false,
        message: 'This event is not available for booking'
      });
    }
    
    // Check if event date has passed
    if (new Date(event.event_date) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book past events'
      });
    }
    
    // Check if enough tickets are available
    if (event.remaining_tickets < number_of_tickets) {
      return res.status(400).json({
        success: false,
        message: `Only ${event.remaining_tickets} tickets are available`
      });
    }
    
    // Calculate total amount
    const total_amount = event.ticket_price * number_of_tickets;
    
    // Create booking
    const booking = await EventBookingModel.create({
      event_id,
      tourist_id: req.user._id,
      number_of_tickets,
      ticket_type,
      total_amount,
      contact_name: contact_name || req.user.name,
      contact_email: contact_email || req.user.email,
      contact_phone: contact_phone || req.user.phone,
      special_requests,
      attendees: attendees.length > 0 ? attendees : Array(number_of_tickets).fill({
        name: contact_name || req.user.name,
        email: contact_email || req.user.email
      })
    });
    
    // Update event ticket count
    await event.updateTicketCount(number_of_tickets);
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error creating event booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
};

/**
 * @desc    Get all bookings for a tourist
 * @route   GET /api/v1/event-bookings/tourist
 * @access  Private (Tourist only)
 */
export const getTouristBookings = async (req, res) => {
  try {
    const {
      status,
      sort = 'desc',
      page = 1,
      limit = 10
    } = req.query;
    
    const filter = { tourist_id: req.user._id };
    
    // Filter by status if provided
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;
    
    // Get bookings with event details
    const bookings = await EventBookingModel.find(filter)
      .sort({ createdAt: sort === 'asc' ? 1 : -1 })
      .skip(skip)
      .limit(pageSize)
      .populate({
        path: 'event_id',
        select: 'title event_date location cover_image event_type status'
      });
      
    const total = await EventBookingModel.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: bookings.length,
      pagination: {
        totalPages: Math.ceil(total / pageSize),
        currentPage: pageNum,
        pageSize,
        total
      },
      data: {
        bookings
      }
    });
  } catch (error) {
    console.error('Error getting tourist bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve bookings',
      error: error.message
    });
  }
};

/**
 * @desc    Get all bookings for an event manager
 * @route   GET /api/v1/event-bookings/manager
 * @access  Private (Event Manager only)
 */
export const getManagerBookings = async (req, res) => {
  try {
    const {
      status,
      event_id,
      sort = 'desc',
      page = 1,
      limit = 10,
      search
    } = req.query;
    
    // First, get all events managed by this user
    const events = await EventModel.find({ manager_id: req.user._id }, '_id');
    const eventIds = events.map(event => event._id);
    
    // Base filter using event IDs
    const filter = { event_id: { $in: eventIds } };
    
    // Filter by specific event if provided
    if (event_id) {
      filter.event_id = event_id;
    }
    
    // Filter by status if provided
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    // Add search functionality if provided
    if (search) {
      filter.$or = [
        { booking_number: { $regex: search, $options: 'i' } },
        { contact_name: { $regex: search, $options: 'i' } },
        { contact_email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;
    
    // Get bookings with tourist and event details
    const bookings = await EventBookingModel.find(filter)
      .sort({ createdAt: sort === 'asc' ? 1 : -1 })
      .skip(skip)
      .limit(pageSize)
      .populate({
        path: 'tourist_id',
        select: 'name email phone profile_picture'
      })
      .populate({
        path: 'event_id',
        select: 'title event_date location ticket_price'
      });
      
    const total = await EventBookingModel.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: bookings.length,
      pagination: {
        totalPages: Math.ceil(total / pageSize),
        currentPage: pageNum,
        pageSize,
        total
      },
      data: {
        bookings
      }
    });
  } catch (error) {
    console.error('Error getting manager bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve bookings',
      error: error.message
    });
  }
};

/**
 * @desc    Get a single booking by ID
 * @route   GET /api/v1/event-bookings/:id
 * @access  Private (Owner or Event Manager only)
 */
export const getBookingById = async (req, res) => {
  try {
    const booking = await EventBookingModel.findById(req.params.id)
      .populate({
        path: 'event_id',
        select: 'title event_date location ticket_price cover_image manager_id'
      })
      .populate({
        path: 'tourist_id',
        select: 'name email phone profile_picture'
      });
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Check if user is authorized to view this booking
    const isOwner = booking.tourist_id._id.toString() === req.user._id.toString();
    const isManager = booking.event_id.manager_id.toString() === req.user._id.toString();
    
    if (!isOwner && !isManager) {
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
    console.error('Error getting booking by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve booking',
      error: error.message
    });
  }
};

/**
 * @desc    Update booking status
 * @route   PUT /api/v1/event-bookings/:id/status
 * @access  Private (Event Manager only)
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status || !['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }
    
    const booking = await EventBookingModel.findById(req.params.id)
      .populate({
        path: 'event_id',
        select: 'manager_id'
      });
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Check if user is the event manager
    if (booking.event_id.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }
    
    // Handle specific status change logic
    if (status === 'cancelled' && booking.status === 'confirmed') {
      // If cancelling a confirmed booking, update event ticket count
      const event = await EventModel.findById(booking.event_id._id);
      event.sold_tickets -= booking.number_of_tickets;
      event.remaining_tickets = event.capacity - event.sold_tickets;
      await event.save();
    }
    
    // Update the booking status
    booking.status = status;
    await booking.save();
    
    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: booking
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status',
      error: error.message
    });
  }
};

/**
 * @desc    Cancel a booking (Tourist only)
 * @route   PUT /api/v1/event-bookings/:id/cancel
 * @access  Private (Tourist only)
 */
export const cancelBooking = async (req, res) => {
  try {
    const { cancellation_reason } = req.body;
    
    const booking = await EventBookingModel.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Check if user is the booking owner
    if (booking.tourist_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }
    
    // Check if booking is already cancelled or completed
    if (['cancelled', 'completed'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a booking that is already ${booking.status}`
      });
    }
    
    // Check if event date has passed
    const event = await EventModel.findById(booking.event_id);
    if (new Date(event.event_date) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a booking for a past event'
      });
    }
    
    // Update the booking
    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by tourist';
    await booking.save();
    
    // Update event ticket count
    event.sold_tickets -= booking.number_of_tickets;
    event.remaining_tickets = event.capacity - event.sold_tickets;
    await event.save();
    
    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
};

/**
 * @desc    Check in attendees for an event
 * @route   POST /api/v1/event-bookings/:id/check-in
 * @access  Private (Event Manager only)
 */
export const checkIn = async (req, res) => {
  try {
    const { attendee_index } = req.body;
    
    const booking = await EventBookingModel.findById(req.params.id)
      .populate({
        path: 'event_id',
        select: 'manager_id event_date'
      });
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Check if user is the event manager
    if (booking.event_id.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to check in attendees for this event'
      });
    }
    
    // Check if booking is confirmed
    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot check in attendees for a booking that is not confirmed'
      });
    }
    
    // Check in specific attendee or all attendees
    if (attendee_index !== undefined) {
      // Check in specific attendee
      if (attendee_index < 0 || attendee_index >= booking.attendees.length) {
        return res.status(400).json({
          success: false,
          message: 'Invalid attendee index'
        });
      }
      
      booking.attendees[attendee_index].checked_in = true;
      booking.attendees[attendee_index].check_in_time = Date.now();
    } else {
      // Check in all attendees
      booking.attendees.forEach(attendee => {
        attendee.checked_in = true;
        attendee.check_in_time = Date.now();
      });
    }
    
    // If all attendees are checked in, mark booking as completed
    const allCheckedIn = booking.attendees.every(attendee => attendee.checked_in);
    if (allCheckedIn) {
      booking.status = 'completed';
    }
    
    await booking.save();
    
    // Add to event attendees list
    await EventModel.findByIdAndUpdate(booking.event_id._id, {
      $addToSet: {
        attendees: {
          user_id: booking.tourist_id,
          booking_id: booking._id,
          check_in_time: Date.now()
        }
      }
    });
    
    res.status(200).json({
      success: true,
      message: attendee_index !== undefined 
        ? `Attendee ${attendee_index + 1} checked in successfully`
        : 'All attendees checked in successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error checking in attendees:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check in attendees',
      error: error.message
    });
  }
};

/**
 * @desc    Add review to an event booking
 * @route   POST /api/v1/event-bookings/:id/review
 * @access  Private (Tourist only)
 */
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating is required and must be between 1 and 5'
      });
    }
    
    const booking = await EventBookingModel.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    // Check if user is the booking owner
    if (booking.tourist_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to review this booking'
      });
    }
    
    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot review a booking that is not completed'
      });
    }
    
    // Check if booking already has a review
    if (booking.review && booking.review.rating) {
      return res.status(400).json({
        success: false,
        message: 'Booking already has a review'
      });
    }
    
    // Add review to booking
    booking.review = {
      rating,
      comment,
      created_at: Date.now()
    };
    
    await booking.save();
    
    // Update event average rating
    const event = await EventModel.findById(booking.event_id);
    
    // Add review to event reviews array
    event.reviews.push({
      user_id: req.user._id,
      rating,
      review: comment,
      created_at: Date.now()
    });
    
    // Calculate new average rating
    const totalRatings = event.reviews.reduce((sum, review) => sum + review.rating, 0);
    event.average_rating = totalRatings / event.reviews.length;
    
    await event.save();
    
    res.status(200).json({
      success: true,
      message: 'Review added successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add review',
      error: error.message
    });
  }
};

export default {
  createBooking,
  getTouristBookings,
  getManagerBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  checkIn,
  addReview
};