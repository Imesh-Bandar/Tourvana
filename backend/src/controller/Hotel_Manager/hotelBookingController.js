import HotelRoomBooking from '../../models/Booking/HotelRoomBooking.model.js';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import Package from '../../models/Hotel_Manager/room_package.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new hotel/room booking
 */
export const createHotelBooking = async (req, res) => {
  try {
    const {
      hotel_manager_id,
      booking_type,
      rooms,
      package_id,
      check_in_date,
      check_out_date,
      number_of_guests,
      number_of_adults,
      number_of_children,
      guests,
      primary_guest,
      special_requests,
      room_preferences,
      dietary_requirements,
      service_charges,
      tax,
      discount,
      extra_charges,
      advance_payment
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId || req.user.id || req.user._id);
    
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create bookings'
      });
    }

    // Validate hotel manager
    const hotelManager = await User.findById(hotel_manager_id);
    if (!hotelManager || hotelManager.primary_role !== 'hotel_manager') {
      return res.status(404).json({
        success: false,
        message: 'Hotel manager not found'
      });
    }

    // Validate dates
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (checkIn < now) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date must be today or in the future'
      });
    }

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Calculate number of nights
    const number_of_nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    let room_charges = 0;
    let validatedRooms = [];
    let packageData = null;

    // Process room bookings
    if (booking_type === 'room' && rooms && rooms.length > 0) {
      for (const roomData of rooms) {
        const room = await Room.findById(roomData.room_id);
        if (!room) {
          return res.status(404).json({
            success: false,
            message: `Room ${roomData.room_id} not found`
          });
        }

        if (!room.is_available) {
          return res.status(400).json({
            success: false,
            message: `Room "${room.room_type}" is not available`
          });
        }

        // Check room availability for the date range
        // TODO: Implement more sophisticated availability checking

        const numberOfRooms = roomData.number_of_rooms || 1;
        const roomCharge = parseFloat(room.price_per_night) * numberOfRooms * number_of_nights;
        room_charges += roomCharge;

        validatedRooms.push({
          room_id: room._id,
          room_type: room.room_type,
          number_of_rooms: numberOfRooms,
          price_per_night: parseFloat(room.price_per_night),
          amenities_requested: roomData.amenities_requested || []
        });
      }
    } else if (booking_type === 'package' && package_id) {
      // Process package booking
      const packageDoc = await Package.findById(package_id);
      if (!packageDoc) {
        return res.status(404).json({
          success: false,
          message: 'Package not found'
        });
      }

      room_charges = parseFloat(packageDoc.price_per_night) * number_of_nights;
      packageData = {
        package_id: packageDoc._id,
        package_name: packageDoc.name,
        package_type: packageDoc.package_type
      };
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking type or missing required data'
      });
    }

    // Calculate total
    const total_amount = room_charges + 
                        (service_charges || 0) + 
                        (tax || 0) + 
                        (extra_charges || 0) - 
                        (discount || 0);

    // Create booking
    const bookingData = {
      tourist_id: req.user.userId,
      hotel_manager_id,
      booking_type,
      check_in_date: checkIn,
      check_out_date: checkOut,
      number_of_nights,
      number_of_guests,
      number_of_adults: number_of_adults || number_of_guests,
      number_of_children: number_of_children || 0,
      guests: guests || [],
      primary_guest,
      special_requests: special_requests || '',
      room_preferences: room_preferences || [],
      dietary_requirements: dietary_requirements || [],
      room_charges,
      service_charges: service_charges || 0,
      tax: tax || 0,
      discount: discount || 0,
      extra_charges: extra_charges || 0,
      total_amount,
      advance_payment: advance_payment || 0
    };

    if (booking_type === 'room') {
      bookingData.rooms = validatedRooms;
    } else if (booking_type === 'package') {
      bookingData.package_id = packageData.package_id;
      bookingData.package_name = packageData.package_name;
      bookingData.package_type = packageData.package_type;
    }

    const booking = new HotelRoomBooking(bookingData);
    await booking.save();

    // Send notification email to hotel manager
    try {
      await sendEmail({
        to: hotelManager.email,
        subject: 'New Hotel Booking Received',
        template: 'hotel_booking_notification',
        data: {
          manager_name: hotelManager.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number,
          check_in_date: checkIn.toLocaleDateString(),
          check_out_date: checkOut.toLocaleDateString(),
          number_of_nights,
          number_of_guests,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    // Send confirmation email to tourist
    try {
      await sendEmail({
        to: primary_guest.email,
        subject: 'Hotel Booking Confirmation',
        template: 'hotel_booking_confirmation',
        data: {
          guest_name: primary_guest.name,
          booking_number: booking.booking_number,
          confirmation_code: booking.confirmation_code,
          check_in_date: checkIn.toLocaleDateString(),
          check_out_date: checkOut.toLocaleDateString(),
          number_of_nights,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await HotelRoomBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('hotel_manager_id', 'name email contact_number roles')
      .populate('rooms.room_id')
      .populate('package_id');

    res.status(201).json({
      success: true,
      message: 'Hotel booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create hotel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating hotel booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all hotel bookings for a tourist
 */
export const getTouristHotelBookings = async (req, res) => {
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
      HotelRoomBooking.find(filter)
        .populate('hotel_manager_id', 'name email contact_number profile_picture roles')
        .populate('rooms.room_id')
        .populate('package_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      HotelRoomBooking.countDocuments(filter)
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
    console.error('Get tourist hotel bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all hotel bookings for a hotel manager
 */
export const getManagerHotelBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { hotel_manager_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      HotelRoomBooking.find(filter)
        .populate('tourist_id', 'name email contact_number profile_picture')
        .populate('rooms.room_id')
        .populate('package_id')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      HotelRoomBooking.countDocuments(filter)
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
    console.error('Get manager hotel bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get hotel booking details by ID
 */
export const getHotelBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await HotelRoomBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('hotel_manager_id', 'name email contact_number profile_picture roles')
      .populate('rooms.room_id')
      .populate('package_id');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.hotel_manager_id._id.toString() === req.user.userId;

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
    console.error('Get hotel booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Update hotel booking status (Manager)
 */
export const updateHotelBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, manager_response, final_price, extra_charges } = req.body;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      hotel_manager_id: req.user.userId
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
    if (extra_charges !== undefined) {
      booking.extra_charges = extra_charges;
      booking.calculateTotal();
    }

    await booking.save();

    // Send notification email to tourist
    try {
      const manager = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: `Hotel Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        template: 'hotel_booking_status_update',
        data: {
          tourist_name: booking.tourist_id.name,
          manager_name: manager.name,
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
    console.error('Update hotel booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Check-in guest
 */
export const checkIn = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      hotel_manager_id: req.user.userId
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
    booking.actual_check_in = new Date();

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-in successful',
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

/**
 * Check-out guest
 */
export const checkOut = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { extra_charges } = req.body;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      hotel_manager_id: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'checked_in') {
      return res.status(400).json({
        success: false,
        message: 'Guest must be checked in before checking out'
      });
    }

    booking.status = 'checked_out';
    booking.actual_check_out = new Date();
    
    if (extra_charges !== undefined) {
      booking.extra_charges = extra_charges;
      booking.calculateTotal();
    }

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Check-out successful',
      data: { booking }
    });

  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking out',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Check-out failed'
    });
  }
};

/**
 * Cancel hotel booking
 */
export const cancelHotelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await HotelRoomBooking.findById(bookingId)
      .populate('tourist_id', 'name email')
      .populate('hotel_manager_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.hotel_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking'
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled (less than 24 hours until check-in)'
      });
    }

    // Calculate cancellation charges and refund
    const cancellationCharges = booking.calculateCancellationCharges();
    const refundAmount = booking.calculateRefund();

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;
    booking.cancellation_charges = cancellationCharges;
    booking.refund_amount = refundAmount;

    await booking.save();

    // Send notification to the other party
    const recipient = isTourist ? booking.hotel_manager_id : booking.tourist_id;
    try {
      await sendEmail({
        to: recipient.email,
        subject: 'Hotel Booking Cancelled',
        template: 'hotel_booking_cancelled',
        data: {
          recipient_name: recipient.name,
          booking_number: booking.booking_number,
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
    console.error('Cancel hotel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

/**
 * Add review to hotel booking
 */
export const addHotelBookingReview = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { rating, review } = req.body;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      tourist_id: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'checked_out') {
      return res.status(400).json({
        success: false,
        message: 'You can only review after checking out'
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
    console.error('Add hotel booking review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Review failed'
    });
  }
};

export default {
  createHotelBooking,
  getTouristHotelBookings,
  getManagerHotelBookings,
  getHotelBookingDetails,
  updateHotelBookingStatus,
  checkIn,
  checkOut,
  cancelHotelBooking,
  addHotelBookingReview
};