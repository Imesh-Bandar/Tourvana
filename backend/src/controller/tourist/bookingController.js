import FoodOrder from '../../models/Food/FoodOrder.Model.js';
import EventBooking from '../../models/EventBookings/EventBooking.js';
import RoomBooking from '../../models/Hotel_Manager/room_booking.js';
import Booking from '../../models/Booking/Booking.model.js';
import User from '../../models/Auth/User.Model.js';
import Event from '../../models/Events/Event.Model.js';
import HotelRoom from '../../models/Hotel_Manager/hotel_rooms.model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';

/**
 * Create a food order
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createFoodOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      provider_id,
      items, // Array of { menu_item_id, quantity, special_instructions }
      delivery_address,
      delivery_date,
      delivery_time,
      payment_method,
      special_instructions
    } = req.body;

    // Validate provider
    const provider = await User.findOne({
      _id: provider_id,
      primary_role: 'food_provider',
      verification_status: 'verified',
      is_active: true
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found or not verified'
      });
    }

    // Validate and calculate order total
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of items) {
      const menuItem = await FoodMenu.findOne({
        _id: item.menu_item_id,
        provider_id: provider_id,
        is_available: true
      });

      if (!menuItem) {
        return res.status(400).json({
          success: false,
          message: `Menu item ${item.menu_item_id} not found or unavailable`
        });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      validatedItems.push({
        menu_item_id: item.menu_item_id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        subtotal: itemTotal,
        special_instructions: item.special_instructions || ''
      });
    }

    // Create food order
    const foodOrder = new FoodOrder({
      customer_id: userId,
      provider_id,
      items: validatedItems,
      total_amount: totalAmount,
      delivery_address,
      delivery_date: new Date(delivery_date),
      delivery_time,
      payment_method: payment_method || 'cash_on_delivery',
      special_instructions: special_instructions || '',
      status: 'pending',
      order_date: new Date()
    });

    await foodOrder.save();

    // Populate the order with customer and provider details
    const populatedOrder = await FoodOrder.findById(foodOrder._id)
      .populate('customer_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number roles.food_provider');

    return res.status(201).json({
      success: true,
      message: 'Food order created successfully',
      data: populatedOrder
    });

  } catch (error) {
    console.error('Create food order error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating food order',
      error: error.message
    });
  }
};

/**
 * Create an event booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createEventBooking = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      event_id,
      number_of_tickets,
      attendee_details, // Array of attendee information
      payment_method,
      special_requests
    } = req.body;

    // Validate event
    const event = await Event.findOne({
      _id: event_id,
      status: 'active'
    }).populate('created_by', 'name email contact_number');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or not active'
      });
    }

    // Check availability
    const existingBookings = await EventBooking.aggregate([
      { $match: { event_id: event._id } },
      { $group: { _id: null, totalTickets: { $sum: '$number_of_tickets' } } }
    ]);

    const bookedTickets = existingBookings.length > 0 ? existingBookings[0].totalTickets : 0;
    const availableTickets = event.max_attendees - bookedTickets;

    if (number_of_tickets > availableTickets) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableTickets} tickets available`
      });
    }

    // Calculate total amount
    const totalAmount = event.price * number_of_tickets;

    // Create event booking
    const eventBooking = new EventBooking({
      event_id,
      customer_id: userId,
      number_of_tickets,
      total_amount: totalAmount,
      attendee_details: attendee_details || [],
      payment_method: payment_method || 'pending',
      special_requests: special_requests || '',
      booking_status: 'confirmed',
      booking_date: new Date()
    });

    await eventBooking.save();

    // Populate the booking
    const populatedBooking = await EventBooking.findById(eventBooking._id)
      .populate('customer_id', 'name email contact_number')
      .populate('event_id')
      .populate({
        path: 'event_id',
        populate: {
          path: 'created_by',
          select: 'name email contact_number'
        }
      });

    return res.status(201).json({
      success: true,
      message: 'Event booking created successfully',
      data: populatedBooking
    });

  } catch (error) {
    console.error('Create event booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating event booking',
      error: error.message
    });
  }
};

/**
 * Create a hotel room booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createHotelBooking = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      room_id,
      check_in_date,
      check_out_date,
      number_of_guests,
      guest_details,
      payment_method,
      special_requests
    } = req.body;

    // Validate room
    const room = await HotelRoom.findOne({
      _id: room_id,
      is_available: true
    }).populate('hotel_manager', 'name email contact_number roles.hotel_manager');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found or not available'
      });
    }

    // Validate dates
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past'
      });
    }

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Check if room is available for the requested dates
    const conflictingBookings = await RoomBooking.find({
      room_id,
      status: { $in: ['confirmed', 'checked_in'] },
      $or: [
        {
          check_in_date: { $lte: checkOut },
          check_out_date: { $gte: checkIn }
        }
      ]
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Room is not available for the selected dates'
      });
    }

    // Calculate total amount
    const numberOfNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalAmount = room.price_per_night * numberOfNights;

    // Create room booking
    const roomBooking = new RoomBooking({
      room_id,
      customer_id: userId,
      check_in_date: checkIn,
      check_out_date: checkOut,
      number_of_guests,
      number_of_nights: numberOfNights,
      total_amount: totalAmount,
      guest_details: guest_details || [],
      payment_method: payment_method || 'pending',
      special_requests: special_requests || '',
      status: 'confirmed',
      booking_date: new Date()
    });

    await roomBooking.save();

    // Populate the booking
    const populatedBooking = await RoomBooking.findById(roomBooking._id)
      .populate('customer_id', 'name email contact_number')
      .populate('room_id')
      .populate({
        path: 'room_id',
        populate: {
          path: 'hotel_manager',
          select: 'name email contact_number'
        }
      });

    return res.status(201).json({
      success: true,
      message: 'Hotel booking created successfully',
      data: populatedBooking
    });

  } catch (error) {
    console.error('Create hotel booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating hotel booking',
      error: error.message
    });
  }
};

/**
 * Create a tour guide booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const createTourGuideBooking = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      tour_guide_id,
      booking_date,
      start_time,
      end_time,
      location,
      number_of_people,
      tour_type,
      special_requests,
      payment_method
    } = req.body;

    // Validate tour guide
    const tourGuide = await User.findOne({
      _id: tour_guide_id,
      primary_role: 'tour_guide',
      verification_status: 'verified',
      is_active: true
    });

    if (!tourGuide) {
      return res.status(404).json({
        success: false,
        message: 'Tour guide not found or not verified'
      });
    }

    // Validate booking date and time
    const bookingDateTime = new Date(booking_date);
    const now = new Date();

    if (bookingDateTime < now) {
      return res.status(400).json({
        success: false,
        message: 'Booking date cannot be in the past'
      });
    }

    // Check if tour guide is available for the requested time
    const conflictingBookings = await Booking.find({
      service_provider_id: tour_guide_id,
      booking_date: bookingDateTime,
      status: { $in: ['confirmed', 'in_progress'] },
      $or: [
        {
          start_time: { $lte: end_time },
          end_time: { $gte: start_time }
        }
      ]
    });

    if (conflictingBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Tour guide is not available at the requested time'
      });
    }

    // Calculate duration and total amount
    const startDateTime = new Date(`${booking_date}T${start_time}`);
    const endDateTime = new Date(`${booking_date}T${end_time}`);
    const durationHours = (endDateTime - startDateTime) / (1000 * 60 * 60);
    const hourlyRate = tourGuide.roles.tour_guide.hourly_rate || 0;
    const totalAmount = hourlyRate * durationHours;

    // Create tour guide booking
    const booking = new Booking({
      customer_id: userId,
      service_provider_id: tour_guide_id,
      service_type: 'tour_guide',
      booking_date: bookingDateTime,
      start_time,
      end_time,
      location,
      number_of_people,
      tour_type: tour_type || 'general',
      duration_hours: durationHours,
      hourly_rate,
      total_amount: totalAmount,
      special_requests: special_requests || '',
      payment_method: payment_method || 'pending',
      status: 'confirmed',
      created_at: new Date()
    });

    await booking.save();

    // Populate the booking
    const populatedBooking = await Booking.findById(booking._id)
      .populate('customer_id', 'name email contact_number')
      .populate('service_provider_id', 'name email contact_number roles.tour_guide');

    return res.status(201).json({
      success: true,
      message: 'Tour guide booking created successfully',
      data: populatedBooking
    });

  } catch (error) {
    console.error('Create tour guide booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating tour guide booking',
      error: error.message
    });
  }
};

/**
 * Get user's bookings
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type, status, page = 1, limit = 10 } = req.query;

    let bookings = {};

    // Get different types of bookings
    if (!type || type === 'food') {
      const foodOrdersQuery = { customer_id: userId };
      if (status) foodOrdersQuery.status = status;

      bookings.foodOrders = await FoodOrder.find(foodOrdersQuery)
        .populate('provider_id', 'name email roles.food_provider')
        .sort({ order_date: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));
    }

    if (!type || type === 'event') {
      const eventBookingsQuery = { customer_id: userId };
      if (status) eventBookingsQuery.booking_status = status;

      bookings.eventBookings = await EventBooking.find(eventBookingsQuery)
        .populate('event_id')
        .populate({
          path: 'event_id',
          populate: {
            path: 'created_by',
            select: 'name email'
          }
        })
        .sort({ booking_date: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));
    }

    if (!type || type === 'hotel') {
      const hotelBookingsQuery = { customer_id: userId };
      if (status) hotelBookingsQuery.status = status;

      bookings.hotelBookings = await RoomBooking.find(hotelBookingsQuery)
        .populate('room_id')
        .populate({
          path: 'room_id',
          populate: {
            path: 'hotel_manager',
            select: 'name email'
          }
        })
        .sort({ booking_date: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));
    }

    if (!type || type === 'tour') {
      const tourBookingsQuery = { customer_id: userId, service_type: 'tour_guide' };
      if (status) tourBookingsQuery.status = status;

      bookings.tourBookings = await Booking.find(tourBookingsQuery)
        .populate('service_provider_id', 'name email roles.tour_guide')
        .sort({ booking_date: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit));
    }

    return res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get user bookings error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message
    });
  }
};

/**
 * Cancel a booking
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const cancelBooking = async (req, res) => {
  try {
    const userId = req.user._id;
    const { bookingId, type } = req.params;
    const { cancellation_reason } = req.body;

    let booking;
    let updateResult;

    switch (type) {
      case 'food':
        booking = await FoodOrder.findOne({ _id: bookingId, customer_id: userId });
        if (booking && booking.status === 'pending') {
          updateResult = await FoodOrder.findByIdAndUpdate(
            bookingId,
            { 
              status: 'cancelled',
              cancellation_reason,
              cancelled_at: new Date()
            },
            { new: true }
          );
        }
        break;

      case 'event':
        booking = await EventBooking.findOne({ _id: bookingId, customer_id: userId });
        if (booking && booking.booking_status === 'confirmed') {
          updateResult = await EventBooking.findByIdAndUpdate(
            bookingId,
            { 
              booking_status: 'cancelled',
              cancellation_reason,
              cancelled_at: new Date()
            },
            { new: true }
          );
        }
        break;

      case 'hotel':
        booking = await RoomBooking.findOne({ _id: bookingId, customer_id: userId });
        if (booking && booking.status === 'confirmed') {
          updateResult = await RoomBooking.findByIdAndUpdate(
            bookingId,
            { 
              status: 'cancelled',
              cancellation_reason,
              cancelled_at: new Date()
            },
            { new: true }
          );
        }
        break;

      case 'tour':
        booking = await Booking.findOne({ 
          _id: bookingId, 
          customer_id: userId, 
          service_type: 'tour_guide' 
        });
        if (booking && booking.status === 'confirmed') {
          updateResult = await Booking.findByIdAndUpdate(
            bookingId,
            { 
              status: 'cancelled',
              cancellation_reason,
              cancelled_at: new Date()
            },
            { new: true }
          );
        }
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid booking type'
        });
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (!updateResult) {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be cancelled at this time'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updateResult
    });

  } catch (error) {
    console.error('Cancel booking error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message
    });
  }
};