import HotelRoomBooking from '../../models/Booking/HotelRoomBooking.model.js';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail as sendNotificationEmail } from '../../mail/email.js';
import { createBookingNotification } from '../../utils/notificationHelper.js';

/**
 * Create a new hotel room booking
 * 
 * This function:
 * 1. Validates the tourist and hotel manager
 * 2. Validates check-in and check-out dates
 * 3. Checks room availability
 * 4. Validates guest capacity
 * 5. Creates the hotel booking
 * 6. Blocks rooms for the booking dates
 * 7. Sends notifications to the hotel manager
 */
export const createHotelBooking = async (req, res) => {
  try {
    const {
      hotel_manager_id,
      rooms,
      check_in_date,
      check_out_date,
      number_of_guests,
      guests,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      room_preferences,
      early_checkin_requested,
      late_checkout_requested
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create hotel bookings'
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
    const checkInDate = new Date(check_in_date);
    const checkOutDate = new Date(check_out_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkInDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past'
      });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Validate and process rooms
    const processedRooms = [];
    let totalRooms = 0;

    for (const roomReq of rooms) {
      const room = await Room.findById(roomReq.room_id);
      if (!room) {
        return res.status(400).json({
          success: false,
          message: `Room not found: ${roomReq.room_id}`
        });
      }

      if (!room.is_available) {
        return res.status(400).json({
          success: false,
          message: `Room is not available: ${room.room_type}`
        });
      }

      // Check room availability for the requested dates
      const isAvailable = await checkRoomAvailability(
        roomReq.room_id,
        checkInDate,
        checkOutDate
      );

      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: `Room is not available for selected dates: ${room.room_type}`
        });
      }

      processedRooms.push({
        room_id: roomReq.room_id,
        room_type: room.room_type,
        price_per_night: room.price_per_night,
        number_of_rooms: roomReq.number_of_rooms || 1
      });

      totalRooms += roomReq.number_of_rooms || 1;
    }

    // Check if total room capacity can accommodate guests
    const totalCapacity = processedRooms.reduce((total, room) => {
      return total + (room.capacity || 2) * room.number_of_rooms;
    }, 0);

    if (number_of_guests > totalCapacity) {
      return res.status(400).json({
        success: false,
        message: `Selected rooms can only accommodate ${totalCapacity} guests`
      });
    }

    // Create hotel booking
    const hotelBooking = new HotelRoomBooking({
      tourist_id: req.user.userId,
      hotel_manager_id,
      rooms: processedRooms,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      number_of_guests,
      guests: guests || [{ 
        name: contact_name,
        age: null,
        special_requirements: ''
      }],
      contact_name,
      contact_email,
      contact_phone,
      special_requests: special_requests || '',
      room_preferences: room_preferences || [],
      early_checkin_requested: early_checkin_requested || false,
      late_checkout_requested: late_checkout_requested || false,
      early_checkin_fee: early_checkin_requested ? 20 : 0,
      late_checkout_fee: late_checkout_requested ? 25 : 0
    });

    // Calculate total amount
    hotelBooking.calculateTotal();
    await hotelBooking.save();

    // Block the rooms for these dates
    await blockRoomsForBooking(processedRooms, checkInDate, checkOutDate);

    // Send in-app notification to hotel manager
    try {
      await createBookingNotification({
        provider_id: hotel_manager_id,
        tourist_id: req.user.userId,
        tourist_name: tourist.name,
        booking_id: hotelBooking._id,
        booking_type: 'hotel',
        total_amount: hotelBooking.total_amount,
        service_name: `${totalRooms} room(s) for ${hotelBooking.number_of_nights} night(s)`
      });
    } catch (notificationError) {
      console.error('Failed to create in-app notification:', notificationError);
    }

    // Send email notification to hotel manager
    try {
      await sendNotificationEmail({
        to: hotelManager.email,
        subject: 'New Hotel Booking',
        template: 'hotel_booking_notification',
        data: {
          manager_name: hotelManager.name,
          tourist_name: tourist.name,
          booking_id: hotelBooking.booking_id,
          check_in_date: checkInDate.toLocaleDateString(),
          check_out_date: checkOutDate.toLocaleDateString(),
          number_of_nights: hotelBooking.number_of_nights,
          number_of_guests,
          total_amount: hotelBooking.total_amount,
          rooms_count: totalRooms
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification email:', emailError);
    }

    // Populate the response
    const populatedBooking = await HotelRoomBooking.findById(hotelBooking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('hotel_manager_id', 'name email contact_number')
      .populate('rooms.room_id', 'room_type description amenities images');

    res.status(201).json({
      success: true,
      message: 'Hotel booking created successfully',
      data: {
        booking_id: hotelBooking.booking_id,
        booking: populatedBooking
      }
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
 * Check room availability for given dates
 */
const checkRoomAvailability = async (roomId, checkInDate, checkOutDate) => {
  try {
    const conflictingBookings = await HotelRoomBooking.find({
      'rooms.room_id': roomId,
      status: { $in: ['confirmed', 'checked_in'] },
      $or: [
        {
          check_in_date: { $lt: checkOutDate },
          check_out_date: { $gt: checkInDate }
        }
      ]
    });

    return conflictingBookings.length === 0;
  } catch (error) {
    console.error('Error checking room availability:', error);
    return false;
  }
};

/**
 * Block rooms for booking
 */
const blockRoomsForBooking = async (rooms, checkInDate, checkOutDate) => {
  try {
    for (const roomData of rooms) {
      const room = await Room.findById(roomData.room_id);
      if (room) {
        // Add availability entries for each date
        const currentDate = new Date(checkInDate);
        while (currentDate < checkOutDate) {
          const existingAvailability = room.availability.find(
            av => av.date.toDateString() === currentDate.toDateString()
          );
          
          if (existingAvailability) {
            existingAvailability.isBooked = true;
          } else {
            room.availability.push({
              date: new Date(currentDate),
              isBooked: true
            });
          }
          
          currentDate.setDate(currentDate.getDate() + 1);
        }
        
        await room.save();
      }
    }
  } catch (error) {
    console.error('Error blocking rooms:', error);
  }
};

/**
 * Get tourist's hotel bookings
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
        .populate('hotel_manager_id', 'name email contact_number roles')
        .populate('rooms.room_id', 'room_type description amenities images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      HotelRoomBooking.countDocuments(filter)
    ]);

    // Add can_cancel flag to each booking
    const formattedBookings = bookings.map(booking => ({
      ...booking.toObject(),
      can_cancel: booking.canBeCancelled(),
      can_checkin_early: booking.canCheckInEarly(),
      can_checkout_late: booking.canCheckOutLate()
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
    console.error('Get tourist hotel bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching hotel bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get hotel manager's bookings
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
        .populate('tourist_id', 'name email contact_number')
        .populate('rooms.room_id', 'room_type description amenities')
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
      message: 'Error fetching hotel bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Confirm hotel booking (Manager only)
 */
export const confirmHotelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { manager_response } = req.body;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      hotel_manager_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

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
        subject: 'Hotel Booking Confirmed',
        template: 'hotel_booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          manager_name: manager.name,
          booking_id: booking.booking_id,
          check_in_date: booking.check_in_date.toLocaleDateString(),
          check_out_date: booking.check_out_date.toLocaleDateString(),
          manager_response
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Hotel booking confirmed successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Confirm hotel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Confirmation failed'
    });
  }
};

/**
 * Check-in to hotel
 */
export const checkInToHotel = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      hotel_manager_id: req.user.userId,
      status: 'confirmed'
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Confirmed booking not found'
      });
    }

    // Check if it's check-in day
    const checkInDate = new Date(booking.check_in_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    checkInDate.setHours(0, 0, 0, 0);

    if (checkInDate > today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in not available yet'
      });
    }

    // Update booking
    booking.status = 'checked_in';
    booking.checked_in_at = new Date();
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

/**
 * Check-out from hotel
 */
export const checkOutFromHotel = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { additional_charges } = req.body;

    const booking = await HotelRoomBooking.findOne({
      _id: bookingId,
      hotel_manager_id: req.user.userId,
      status: 'checked_in'
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Checked-in booking not found'
      });
    }

    // Add additional charges if any
    if (additional_charges && additional_charges.length > 0) {
      booking.additional_services.push(...additional_charges);
      booking.calculateTotal();
    }

    // Update booking
    booking.status = 'checked_out';
    booking.checked_out_at = new Date();
    await booking.save();

    // Unblock the rooms
    await unblockRoomsAfterCheckout(booking.rooms, booking.check_in_date, booking.check_out_date);

    res.status(200).json({
      success: true,
      message: 'Checked out successfully',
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
 * Unblock rooms after checkout
 */
const unblockRoomsAfterCheckout = async (rooms, checkInDate, checkOutDate) => {
  try {
    for (const roomData of rooms) {
      const room = await Room.findById(roomData.room_id);
      if (room) {
        // Remove availability entries for past dates
        const currentDate = new Date(checkInDate);
        while (currentDate < checkOutDate) {
          const availabilityIndex = room.availability.findIndex(
            av => av.date.toDateString() === currentDate.toDateString()
          );
          
          if (availabilityIndex !== -1) {
            room.availability.splice(availabilityIndex, 1);
          }
          
          currentDate.setDate(currentDate.getDate() + 1);
        }
        
        await room.save();
      }
    }
  } catch (error) {
    console.error('Error unblocking rooms:', error);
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
        message: 'Hotel booking not found'
      });
    }

    // Check if user can cancel this booking
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.hotel_manager_id._id.toString() === req.user.userId;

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
        message: 'This booking cannot be cancelled (less than 24 hours until check-in)'
      });
    }

    // Update booking
    booking.status = 'cancelled';
    booking.cancelled_at = new Date();
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';

    await booking.save();

    // Unblock the rooms
    await unblockRoomsAfterCheckout(booking.rooms, booking.check_in_date, booking.check_out_date);

    res.status(200).json({
      success: true,
      message: 'Hotel booking cancelled successfully',
      data: { booking }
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
 * Get hotel booking details
 */
export const getHotelBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await HotelRoomBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number')
      .populate('hotel_manager_id', 'name email contact_number roles')
      .populate('rooms.room_id', 'room_type description price_per_night amenities images capacity');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Hotel booking not found'
      });
    }

    // Check if user has access to this booking
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isManager = booking.hotel_manager_id._id.toString() === req.user.userId;

    if (!isTourist && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking'
      });
    }

    // Add additional flags
    const formattedBooking = {
      ...booking.toObject(),
      can_cancel: booking.canBeCancelled(),
      can_checkin_early: booking.canCheckInEarly(),
      can_checkout_late: booking.canCheckOutLate()
    };

    res.status(200).json({
      success: true,
      data: { booking: formattedBooking }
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

export default {
  createHotelBooking,
  getTouristHotelBookings,
  getManagerHotelBookings,
  confirmHotelBooking,
  checkInToHotel,
  checkOutFromHotel,
  cancelHotelBooking,
  getHotelBookingDetails
};