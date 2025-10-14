import mongoose from 'mongoose';
import TourBooking from '../../models/TourGuide/TourBooking.model.js';
import TripPackage from '../../models/TourGuide/TripPackage.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';
import { createNotification } from '../../services/notificationService.js';

/**
 * Create a new tour guide booking
 */
export const createTourGuideBooking = async (req, res) => {
  try {
    console.log('Received booking request:', req.body);
    console.log('User from token:', req.user);

    const {
      tour_guide_id,
      booking_type = 'custom',
      trip_package_id,
      destination,
      start_date,
      end_date,
      tour_date, // Alternative field name for single-day tours
      number_of_people,
      number_of_travelers, // Alternative field name
      travelers,
      traveler_names, // Alternative field name
      contact_name,
      contact_email,
      contact_phone,
      language_preference,
      preferred_language, // Alternative field name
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
      tour_type,
      total_amount,
      pickup_location,
      tour_details
    } = req.body;

    // Validation - explicit check for required fields with helpful error messages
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

    if (!tour_date && !start_date) {
      return res.status(400).json({
        success: false,
        message: 'Tour date / start date is required'
      });
    }

    // Use either tour_date or start_date (flexibility)
    const effectiveDate = tour_date || start_date;

    // Handle alternative field names and set defaults
    const finalStartDate = start_date || tour_date;
    const finalEndDate = end_date || tour_date;
    const finalNumberOfPeople = number_of_people || number_of_travelers || 1;
    const finalLanguagePreference = language_preference || preferred_language || 'English';

    // Handle traveler names conversion
    let finalTravelers = travelers || [];
    if (traveler_names && Array.isArray(traveler_names)) {
      finalTravelers = traveler_names.filter(name => name && name.trim()).map(name => ({ name: name.trim() }));
    }

    // Get user info for contact details if not provided
    const user = await User.findById(req.user.userId);
    const finalContactName = contact_name || user.name;
    const finalContactEmail = contact_email || user.email;
    const finalContactPhone = contact_phone || user.contact_number || user.phone;

    // Validate required fields
    if (!tour_guide_id || !destination || !finalStartDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: tour_guide_id, destination, and start_date (or tour_date)',
        received_fields: Object.keys(req.body)
      });
    }

    if (!finalContactName || !finalContactEmail) {
      return res.status(400).json({
        success: false,
        message: 'Contact information is required. Please provide contact_name and contact_email, or ensure your profile has this information.',
        user_profile: {
          name: user.name,
          email: user.email,
          contact_number: user.contact_number
        }
      });
    }

    // Validate tourist
    const touristId = req.user.userId || req.user.id || req.user._id;
    if (!touristId) {
      return res.status(401).json({
        success: false,
        message: 'User ID not found in token'
      });
    }

    const tourist = await User.findById(touristId);
    // Check both JWT token role and database primary_role
    const userRole = req.user.role || tourist?.primary_role;
    if (!tourist || userRole !== 'tourist') {
      console.log('Tourist role check failed:', {
        jwt_role: req.user.role,
        db_primary_role: tourist?.primary_role,
        user_role: userRole
      });
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create bookings'
      });
    }

    // Handle tour guide ID validation and mock ID conversion
    let finalTourGuideId = tour_guide_id;

    if (!mongoose.Types.ObjectId.isValid(tour_guide_id)) {
      // For demo purposes, if it's a mock ID, try to find any tour guide
      if (tour_guide_id.startsWith('guide_')) {
        const anyTourGuide = await User.findOne({ primary_role: 'tour_guide' });
        if (anyTourGuide) {
          // Use the first available tour guide for demo bookings
          finalTourGuideId = anyTourGuide._id.toString();
        } else {
          return res.status(400).json({
            success: false,
            message: 'No tour guides available in the system. Please contact an administrator.'
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid tour guide ID format. Expected MongoDB ObjectId.',
          provided_id: tour_guide_id
        });
      }
    }

    // Validate tour guide
    const tourGuide = await User.findById(finalTourGuideId);
    if (!tourGuide || tourGuide.primary_role !== 'tour_guide') {
      return res.status(404).json({
        success: false,
        message: 'Tour guide not found or user is not a tour guide',
        tour_guide_id: finalTourGuideId
      });
    }

    // Validate dates
    const startDate = new Date(finalStartDate);
    const endDate = new Date(finalEndDate);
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

    let base_price = 0;
    let packageData = null;
    let tourType = 'custom';

    // Handle package booking
    if (booking_type === 'package' && trip_package_id) {
      if (!mongoose.Types.ObjectId.isValid(trip_package_id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid trip package ID format'
        });
      }

      const tripPackage = await TripPackage.findById(trip_package_id);
      if (!tripPackage) {
        return res.status(404).json({
          success: false,
          message: 'Trip package not found'
        });
      }

      if (!tripPackage.is_active) {
        return res.status(400).json({
          success: false,
          message: 'This package is not currently available'
        });
      }

      base_price = tripPackage.price_per_person * finalNumberOfPeople;
      packageData = {
        trip_package_id: tripPackage._id,
        package_name: tripPackage.package_name
      };
      tourType = tripPackage.tour_type;
    }

    // Use total_amount from frontend if provided, otherwise calculate from base_price
    const finalTotalAmount = total_amount || base_price;

    // Create booking
    const bookingData = {
      tourist_id: touristId,
      tour_guide_id: finalTourGuideId,
      booking_type,
      destination,
      tour_type: tour_type || tourType,
      start_date: startDate,
      end_date: endDate,
      number_of_people: finalNumberOfPeople,
      travelers: finalTravelers,
      contact_name: finalContactName,
      contact_email: finalContactEmail,
      contact_phone: finalContactPhone || 'Not provided',
      language_preference: finalLanguagePreference,
      special_requests: special_requests || '',
      dietary_requirements: dietary_requirements || [],
      accessibility_requirements: accessibility_requirements || [],
      accommodation_preference: accommodation_preference || 'no_preference',
      transportation_required: transportation_required || false,
      accommodation_required: accommodation_required || false,
      meals_required: meals_required || false,
      custom_itinerary: custom_itinerary || pickup_location || '',
      custom_activities: custom_activities || [],
      base_price: finalTotalAmount,
      total_amount: finalTotalAmount,
      emergency_contact: emergency_contact || {}
    };

    if (packageData) {
      bookingData.trip_package_id = packageData.trip_package_id;
      bookingData.package_name = packageData.package_name;
    }

    console.log('Creating booking with data:', bookingData);

    const booking = new TourBooking(bookingData);
    await booking.save();

    console.log('Booking created successfully:', booking._id);

    // Create notification for tour guide
    try {
      await createNotification(
        finalTourGuideId,
        'booking_request',
        'New Tour Booking Request',
        `You have a new booking request from ${finalContactName} for ${destination} on ${startDate.toLocaleDateString()}.`,
        booking._id,
        {
          tourist_name: finalContactName,
          destination,
          start_date: startDate,
          number_of_people: finalNumberOfPeople,
          total_amount: finalTotalAmount
        }
      );
      console.log('✅ Notification sent to tour guide');
    } catch (notifError) {
      console.error('❌ Error creating notification:', notifError);
    }

    // Send notification emails (async, don't wait)
    setImmediate(async () => {
      try {
        await sendEmail({
          to: tourGuide.email,
          subject: 'New Tour Booking Received',
          template: 'tour_booking_notification',
          data: {
            guide_name: tourGuide.name,
            tourist_name: tourist.name,
            booking_number: booking.booking_number,
            destination,
            start_date: startDate.toLocaleDateString(),
            end_date: endDate.toLocaleDateString(),
            number_of_people: number_of_people || 1
          }
        });
      } catch (emailError) {
        console.error('Failed to send notification email:', emailError);
      }
    });

    // Populate and return booking
    const populatedBooking = await TourBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('tour_guide_id', 'name email contact_number roles profile_picture')
      .populate('trip_package_id');

    res.status(201).json({
      success: true,
      message: 'Tour booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create tour guide booking error:', error);

    // Handle specific ObjectId cast errors
    if (error.name === 'CastError' && error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid ID format provided',
        error: `Invalid ${error.path}: ${error.value}`
      });
    }

    // Handle validation errors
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
export const getTouristTourBookings = async (req, res) => {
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
        .populate('tour_guide_id', 'name email contact_number profile_picture roles average_rating')
        .populate('trip_package_id')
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
    console.error('Get tourist tour bookings error:', error);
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
export const getGuideTourBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { tour_guide_id: req.user._id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      TourBooking.find(filter)
        .populate('tourist_id', 'name email contact_number profile_picture')
        .populate('trip_package_id', 'package_name destination price_per_person duration')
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
export const getTourBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await TourBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('tour_guide_id', 'name email contact_number profile_picture roles average_rating')
      .populate('trip_package_id');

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
    console.error('Get tour booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Update tour booking status (Guide)
 */
export const updateTourBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const {
      status,
      guide_response,
      custom_quote,
      custom_quote_details,
      transportation_cost,
      accommodation_cost,
      meals_cost,
      additional_charges
    } = req.body;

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

    // Update costs if provided
    if (custom_quote !== undefined) booking.custom_quote = custom_quote;
    if (custom_quote_details) booking.custom_quote_details = custom_quote_details;
    if (transportation_cost !== undefined) booking.transportation_cost = transportation_cost;
    if (accommodation_cost !== undefined) booking.accommodation_cost = accommodation_cost;
    if (meals_cost !== undefined) booking.meals_cost = meals_cost;
    if (additional_charges !== undefined) booking.additional_charges = additional_charges;

    // Recalculate total if costs updated
    if (transportation_cost !== undefined || accommodation_cost !== undefined ||
      meals_cost !== undefined || additional_charges !== undefined || custom_quote !== undefined) {
      if (custom_quote !== undefined) {
        booking.base_price = custom_quote;
      }
      booking.calculateTotal();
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
    console.error('Update tour booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Start trip
 */
export const startTrip = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await TourBooking.findOne({
      _id: bookingId,
      tour_guide_id: req.user.userId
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
        message: 'Only confirmed bookings can be started'
      });
    }

    booking.status = 'in_progress';
    booking.trip_started = true;
    booking.trip_start_time = new Date();

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Trip started successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Start trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting trip',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Start failed'
    });
  }
};

/**
 * Complete trip
 */
export const completeTrip = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await TourBooking.findOne({
      _id: bookingId,
      tour_guide_id: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Only trips in progress can be completed'
      });
    }

    booking.status = 'completed';
    booking.trip_completed = true;
    booking.trip_completion_time = new Date();

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Trip completed successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Complete trip error:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing trip',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Completion failed'
    });
  }
};

/**
 * Cancel tour booking
 */
export const cancelTourBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    console.log('Cancel booking request body:', req.body);
    console.log('Cancellation reason received:', cancellation_reason, 'Type:', typeof cancellation_reason);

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

    // Check if booking can be cancelled (more than 24 hours before start)
    const now = new Date();
    const startDate = new Date(booking.start_date);
    const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);

    if (hoursUntilStart <= 24) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled (less than 24 hours until trip start)'
      });
    }

    // Calculate cancellation charges and refund
    let cancellationCharges = 0;
    if (hoursUntilStart > 72) {
      cancellationCharges = 0; // No charges if cancelled more than 72 hours before
    } else if (hoursUntilStart > 24) {
      cancellationCharges = booking.total_amount * 0.1; // 10% charge if cancelled 24-72 hours before
    } else {
      cancellationCharges = booking.total_amount * 0.5; // 50% charge if cancelled less than 24 hours before
    }

    const refundAmount = Math.max(0, booking.total_amount - cancellationCharges);

    // Handle cancellation_reason - it might be an object or string
    let finalCancellationReason = 'Cancelled by user';
    if (cancellation_reason) {
      if (typeof cancellation_reason === 'string') {
        finalCancellationReason = cancellation_reason;
      } else if (typeof cancellation_reason === 'object' && cancellation_reason.cancellation_reason) {
        finalCancellationReason = cancellation_reason.cancellation_reason;
      }
    }

    booking.status = 'cancelled';
    booking.cancellation_reason = finalCancellationReason;
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;
    booking.cancellation_charges = cancellationCharges;
    booking.refund_amount = refundAmount;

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
          cancellation_reason: booking.cancellation_reason,
          cancellation_charges: cancellationCharges,
          refund_amount: refundAmount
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
        cancellation_charges: cancellationCharges,
        refund_amount: refundAmount
      }
    });

  } catch (error) {
    console.error('Cancel tour booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

/**
 * Add review to tour booking
 */
export const addTourBookingReview = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { rating, review, tour_guide_rating } = req.body;

    const booking = await TourBooking.findOne({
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
        message: 'You can only review completed trips'
      });
    }

    booking.rating = rating;
    booking.review = review;
    booking.tour_guide_rating = tour_guide_rating || rating;
    booking.review_date = new Date();

    await booking.save();

    // Update package rating if applicable
    if (booking.trip_package_id) {
      const tripPackage = await TripPackage.findById(booking.trip_package_id);
      if (tripPackage) {
        const totalRating = (tripPackage.average_rating * tripPackage.total_reviews) + rating;
        tripPackage.total_reviews += 1;
        tripPackage.average_rating = totalRating / tripPackage.total_reviews;
        await tripPackage.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Review added successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Add tour booking review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Review failed'
    });
  }
};

export default {
  createTourGuideBooking,
  getTouristTourBookings,
  getGuideTourBookings,
  getTourBookingDetails,
  updateTourBookingStatus,
  startTrip,
  completeTrip,
  cancelTourBooking,
  addTourBookingReview
};