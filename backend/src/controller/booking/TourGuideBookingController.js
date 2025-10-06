import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';
import TripPackage from '../../models/TourGuide/TripPackage.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new tour guide booking
 */
export const createTourGuideBooking = async (req, res) => {
  try {
    const {
      tour_guide_id,
      booking_type,
      trip_package_id,
      destination,
      tour_type,
      start_date,
      end_date,
      number_of_people,
      travelers,
      contact_name,
      contact_email,
      contact_phone,
      language_preference,
      special_requests,
      dietary_requirements,
      accessibility_requirements,
      accommodation_preference,
      transportation_required,
      accommodation_required,
      meals_required,
      custom_itinerary,
      custom_activities,
      emergency_contact,
      base_price,
      custom_quote
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found'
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

    // If package booking, validate package
    let packageDetails = null;
    if (booking_type === 'package' && trip_package_id) {
      const tripPackage = await TripPackage.findById(trip_package_id);
      if (!tripPackage || tripPackage.tour_guide_id.toString() !== tour_guide_id) {
        return res.status(404).json({
          success: false,
          message: 'Trip package not found or does not belong to this tour guide'
        });
      }
      packageDetails = {
        package_name: tripPackage.package_name,
        base_price: tripPackage.price
      };
    }

    // Create booking
    const booking = new TourGuideBooking({
      tourist_id: req.user.userId,
      tour_guide_id,
      booking_type,
      trip_package_id,
      package_name: packageDetails?.package_name,
      destination,
      tour_type,
      start_date,
      end_date,
      number_of_people,
      travelers,
      contact_name,
      contact_email,
      contact_phone,
      language_preference,
      special_requests,
      dietary_requirements,
      accessibility_requirements,
      accommodation_preference,
      transportation_required,
      accommodation_required,
      meals_required,
      custom_itinerary,
      custom_activities,
      emergency_contact,
      base_price: base_price || packageDetails?.base_price || 0,
      custom_quote
    });

    booking.calculateTotal();
    await booking.save();

    // Send notification email to tour guide
    try {
      await sendEmail({
        to: tourGuide.email,
        subject: 'New Tour Guide Booking Request',
        template: 'booking_request',
        data: {
          provider_name: tourGuide.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number,
          destination,
          start_date: new Date(start_date).toLocaleDateString(),
          end_date: new Date(end_date).toLocaleDateString(),
          number_of_people,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Populate booking
    const populatedBooking = await TourGuideBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('tour_guide_id', 'name email contact_number')
      .populate('trip_package_id', 'package_name destination');

    res.status(201).json({
      success: true,
      message: 'Tour guide booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create tour guide booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all tour guide bookings for a tourist
 */
export const getTouristTourGuideBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const query = { tourist_id: req.user.userId };
    if (status && status !== 'all') {
      query.status = status;
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const bookings = await TourGuideBooking.find(query)
      .populate('tour_guide_id', 'name email contact_number profile_picture')
      .populate('trip_package_id', 'package_name destination')
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean();

    const totalCount = await TourGuideBooking.countDocuments(query);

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
    console.error('Get tourist tour guide bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all tour guide bookings for a provider (tour guide)
 */
export const getProviderTourGuideBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const query = { tour_guide_id: req.user.userId };
    if (status && status !== 'all') {
      query.status = status;
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const bookings = await TourGuideBooking.find(query)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('trip_package_id', 'package_name destination')
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .lean();

    const totalCount = await TourGuideBooking.countDocuments(query);

    // Get status counts for dashboard
    const statusCounts = await TourGuideBooking.aggregate([
      { $match: { tour_guide_id: req.user.userId } },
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
    console.error('Get provider tour guide bookings error:', error);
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
export const getTourGuideBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await TourGuideBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('tour_guide_id', 'name email contact_number profile_picture')
      .populate('trip_package_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isTourGuide = booking.tour_guide_id._id.toString() === req.user.userId;

    if (!isTourist && !isTourGuide) {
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
    console.error('Get tour guide booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Tour guide accepts a booking
 */
export const acceptTourGuideBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { guide_response, custom_quote, custom_quote_details } = req.body;

    const booking = await TourGuideBooking.findOne({
      _id: bookingId,
      tour_guide_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be accepted'
      });
    }

    booking.status = 'confirmed';
    booking.guide_response = guide_response || '';
    booking.response_date = new Date();

    // If custom quote provided, update pricing
    if (custom_quote) {
      booking.custom_quote = custom_quote;
      booking.custom_quote_details = custom_quote_details || '';
      booking.calculateTotal();
    }

    await booking.save();

    // Send notification to tourist
    try {
      const tourGuide = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Tour Guide Booking Accepted',
        template: 'booking_accepted',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: tourGuide.name,
          booking_number: booking.booking_number,
          guide_response,
          total_amount: booking.total_amount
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
    console.error('Accept tour guide booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Accept failed'
    });
  }
};

/**
 * Tour guide confirms a booking (already accepted)
 */
export const confirmTourGuideBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { guide_response } = req.body;

    const booking = await TourGuideBooking.findOne({
      _id: bookingId,
      tour_guide_id: req.user.userId,
      status: { $in: ['pending', 'confirmed'] }
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be confirmed'
      });
    }

    booking.status = 'confirmed';
    if (guide_response) {
      booking.guide_response = guide_response;
    }
    booking.response_date = booking.response_date || new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const tourGuide = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Tour Guide Booking Confirmed',
        template: 'booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: tourGuide.name,
          booking_number: booking.booking_number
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
    console.error('Confirm tour guide booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Confirm failed'
    });
  }
};

/**
 * Tour guide rejects a booking
 */
export const rejectTourGuideBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { guide_response } = req.body;

    const booking = await TourGuideBooking.findOne({
      _id: bookingId,
      tour_guide_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be rejected'
      });
    }

    booking.status = 'rejected';
    booking.guide_response = guide_response || 'Sorry, I am not available for these dates.';
    booking.response_date = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const tourGuide = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Tour Guide Booking Declined',
        template: 'booking_rejected',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: tourGuide.name,
          booking_number: booking.booking_number,
          guide_response: booking.guide_response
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
    console.error('Reject tour guide booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Reject failed'
    });
  }
};

/**
 * Update booking status (for in_progress, completed, etc.)
 */
export const updateTourGuideBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const validStatuses = ['in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const booking = await TourGuideBooking.findOne({
      _id: bookingId,
      tour_guide_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Status transition validation
    if (status === 'in_progress' && booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Can only start a confirmed booking'
      });
    }

    if (status === 'completed' && booking.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Can only complete a booking that is in progress'
      });
    }

    // Update status and related fields
    booking.status = status;

    if (status === 'in_progress') {
      booking.trip_started = true;
      booking.trip_start_time = new Date();
    } else if (status === 'completed') {
      booking.trip_completed = true;
      booking.trip_completion_time = new Date();
    }

    await booking.save();

    // Send notification to tourist
    try {
      const tourGuide = await User.findById(req.user.userId);
      const statusMessage = status === 'in_progress' ? 'Tour has started' : 'Tour has been completed';
      
      await sendEmail({
        to: booking.tourist_id.email,
        subject: `Tour Guide Booking ${status.replace('_', ' ').toUpperCase()}`,
        template: 'booking_status_update',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: tourGuide.name,
          booking_number: booking.booking_number,
          status_message: statusMessage
        }
      });
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: `Booking marked as ${status}`,
      data: { booking }
    });

  } catch (error) {
    console.error('Update tour guide booking status error:', error);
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
export const cancelTourGuideBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await TourGuideBooking.findById(bookingId)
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
    const isTourGuide = booking.tour_guide_id._id.toString() === req.user.userId;

    if (!isTourist && !isTourGuide) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled. It may be too close to the start date or already completed.'
      });
    }

    // Calculate cancellation charges and refund
    booking.cancellation_charges = booking.calculateCancellationCharges();
    booking.refund_amount = booking.calculateRefund();

    // Update booking status
    booking.status = 'cancelled';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;
    booking.cancellation_reason = cancellation_reason || 'No reason provided';

    await booking.save();

    // Send notifications
    try {
      const cancelledBy = isTourist ? 'tourist' : 'tour guide';
      const otherParty = isTourist ? booking.tour_guide_id : booking.tourist_id;
      const cancellerName = isTourist ? booking.tourist_id.name : booking.tour_guide_id.name;
      
      await sendEmail({
        to: otherParty.email,
        subject: 'Tour Guide Booking Cancelled',
        template: 'booking_cancelled',
        data: {
          recipient_name: otherParty.name,
          canceller_name: cancellerName,
          cancelled_by: cancelledBy,
          booking_number: booking.booking_number,
          cancellation_reason: booking.cancellation_reason,
          refund_amount: booking.refund_amount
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
        cancellation_charges: booking.cancellation_charges,
        refund_amount: booking.refund_amount
      }
    });

  } catch (error) {
    console.error('Cancel tour guide booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

export default {
  createTourGuideBooking,
  getTouristTourGuideBookings,
  getProviderTourGuideBookings,
  getTourGuideBookingDetails,
  acceptTourGuideBooking,
  confirmTourGuideBooking,
  rejectTourGuideBooking,
  updateTourGuideBookingStatus,
  cancelTourGuideBooking
};