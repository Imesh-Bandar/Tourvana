/**
 * Booking controller for tourists
 * Handles all booking operations for different services
 */

import Booking from '../../models/Booking/Booking.model.js';
import HotelRoom from '../../models/Hotel_Manager/hotel_rooms.model.js';
import RoomBooking from '../../models/Hotel_Manager/room_booking.js';
import Event from '../../models/Events/Event.Model.js';
import EventBooking from '../../models/EventBookings/EventBooking.js';
import FoodItem from '../../models/FoodItem.Model.js';
import FoodOrder from '../../models/Food/FoodOrder.model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Book a hotel room
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const bookHotelRoom = async (req, res) => {
  try {
    const touristId = req.user._id;
    const {
      room_id,
      check_in_date,
      check_out_date,
      guests,
      special_requests
    } = req.body;

    // Validate dates
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    
    if (checkIn >= checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    if (checkIn < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past'
      });
    }

    // Find the room
    const room = await HotelRoom.findById(room_id).populate('hotel_manager');
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (!room.is_available) {
      return res.status(400).json({
        success: false,
        message: 'Room is not available'
      });
    }

    if (guests > room.max_occupancy) {
      return res.status(400).json({
        success: false,
        message: `Room can accommodate maximum ${room.max_occupancy} guests`
      });
    }

    // Check if room is already booked for these dates
    const existingBooking = await RoomBooking.findOne({
      room: room_id,
      status: { $ne: 'cancelled' },
      $or: [
        {
          check_in_date: { $lte: checkOut },
          check_out_date: { $gte: checkIn }
        }
      ]
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'Room is already booked for these dates'
      });
    }

    // Calculate total price
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * room.price_per_night;

    // Create booking
    const booking = new RoomBooking({
      room: room_id,
      guest: touristId,
      hotel_manager: room.hotel_manager._id,
      check_in_date: checkIn,
      check_out_date: checkOut,
      number_of_guests: guests,
      total_price: totalPrice,
      special_requests,
      status: 'confirmed',
      payment_status: 'pending',
      booking_date: new Date()
    });

    await booking.save();

    // Populate booking details for response
    await booking.populate('room guest hotel_manager');

    res.status(201).json({
      success: true,
      message: 'Room booked successfully',
      data: {
        booking_id: booking._id,
        room: {
          id: room._id,
          type: room.room_type,
          number: room.room_number,
          hotel: room.hotel_manager.roles.hotel_manager.hotel_name
        },
        check_in: booking.check_in_date,
        check_out: booking.check_out_date,
        nights,
        total_price: booking.total_price,
        status: booking.status,
        payment_status: booking.payment_status
      }
    });

  } catch (error) {
    console.error('Book hotel room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book hotel room',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Book a tour with a tour guide
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const bookTourGuide = async (req, res) => {
  try {
    const touristId = req.user._id;
    const {
      tour_guide_id,
      booking_date,
      duration_hours,
      meeting_location,
      special_requirements,
      group_size
    } = req.body;

    // Validate booking date
    const bookingDate = new Date(booking_date);
    if (bookingDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Booking date cannot be in the past'
      });
    }

    // Find tour guide
    const tourGuide = await User.findOne({
      _id: tour_guide_id,
      primary_role: 'tour_guide',
      'roles.tour_guide.approval_status': 'approved',
      is_active: true
    });

    if (!tourGuide) {
      return res.status(404).json({
        success: false,
        message: 'Tour guide not found or not available'
      });
    }

    // Check if tour guide is available on this date
    const existingBooking = await Booking.findOne({
      provider: tour_guide_id,
      booking_date: {
        $gte: new Date(bookingDate.setHours(0, 0, 0, 0)),
        $lt: new Date(bookingDate.setHours(23, 59, 59, 999))
      },
      status: { $ne: 'cancelled' }
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'Tour guide is not available on this date'
      });
    }

    // Calculate total price
    const hourlyRate = tourGuide.roles.tour_guide.hourly_rate || 0;
    const totalPrice = hourlyRate * duration_hours;

    // Create booking
    const booking = new Booking({
      customer: touristId,
      provider: tour_guide_id,
      service_type: 'tour_guide',
      booking_date: bookingDate,
      details: {
        duration_hours,
        meeting_location,
        special_requirements,
        group_size,
        hourly_rate: hourlyRate
      },
      total_amount: totalPrice,
      status: 'pending',
      payment_status: 'pending'
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Tour guide booked successfully',
      data: {
        booking_id: booking._id,
        tour_guide: {
          id: tourGuide._id,
          name: tourGuide.name,
          contact: tourGuide.contact_number
        },
        booking_date: booking.booking_date,
        duration: duration_hours,
        total_price: booking.total_amount,
        status: booking.status
      }
    });

  } catch (error) {
    console.error('Book tour guide error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book tour guide',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Order food from a provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const orderFood = async (req, res) => {
  try {
    const touristId = req.user._id;
    const {
      provider_id,
      items, // Array of { item_id, quantity }
      delivery_address,
      delivery_date,
      special_instructions
    } = req.body;

    // Validate provider
    const provider = await User.findOne({
      _id: provider_id,
      primary_role: 'food_provider',
      'roles.food_provider.approval_status': 'approved',
      is_active: true
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found or not available'
      });
    }

    // Validate and calculate items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const foodItem = await FoodItem.findOne({
        _id: item.item_id,
        provider: provider_id,
        is_available: true
      });

      if (!foodItem) {
        return res.status(400).json({
          success: false,
          message: `Item ${item.item_id} not available`
        });
      }

      const itemTotal = foodItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        item: foodItem._id,
        name: foodItem.name,
        quantity: item.quantity,
        price: foodItem.price,
        total: itemTotal
      });
    }

    // Create food order
    const order = new FoodOrder({
      customer: touristId,
      provider: provider_id,
      items: orderItems,
      total_amount: totalAmount,
      delivery_address,
      delivery_date: new Date(delivery_date),
      special_instructions,
      order_status: 'pending',
      payment_status: 'pending'
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: 'Food order placed successfully',
      data: {
        order_id: order._id,
        provider: {
          id: provider._id,
          name: provider.name,
          business_name: provider.roles.food_provider.business_name
        },
        items: orderItems,
        total_amount: order.total_amount,
        delivery_date: order.delivery_date,
        status: order.order_status
      }
    });

  } catch (error) {
    console.error('Order food error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to place food order',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Book an event
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const bookEvent = async (req, res) => {
  try {
    const touristId = req.user._id;
    const {
      event_id,
      number_of_tickets,
      attendee_names,
      special_requirements
    } = req.body;

    // Find event
    const event = await Event.findById(event_id).populate('organizer');
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.status !== 'upcoming') {
      return res.status(400).json({
        success: false,
        message: 'Event is not available for booking'
      });
    }

    if (event.date < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Event has already passed'
      });
    }

    // Check availability
    const bookedTickets = await EventBooking.aggregate([
      {
        $match: {
          event: event._id,
          status: { $ne: 'cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$number_of_tickets' }
        }
      }
    ]);

    const totalBooked = bookedTickets[0]?.total || 0;
    const availableTickets = event.max_attendees - totalBooked;

    if (number_of_tickets > availableTickets) {
      return res.status(400).json({
        success: false,
        message: `Only ${availableTickets} tickets available`
      });
    }

    // Calculate total price
    const totalPrice = event.ticket_price * number_of_tickets;

    // Create event booking
    const booking = new EventBooking({
      event: event_id,
      attendee: touristId,
      organizer: event.organizer._id,
      number_of_tickets,
      attendee_names: attendee_names || [],
      total_price: totalPrice,
      special_requirements,
      booking_status: 'confirmed',
      payment_status: 'pending'
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Event booked successfully',
      data: {
        booking_id: booking._id,
        event: {
          id: event._id,
          title: event.title,
          date: event.date,
          location: event.location
        },
        tickets: number_of_tickets,
        total_price: booking.total_price,
        status: booking.booking_status
      }
    });

  } catch (error) {
    console.error('Book event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book event',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Get user bookings
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserBookings = async (req, res) => {
  try {
    const touristId = req.user._id;
    const { type, status, page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;
    let bookings = [];
    let total = 0;

    // Get different types of bookings based on filter
    if (!type || type === 'hotel') {
      const hotelBookings = await RoomBooking.find({
        guest: touristId,
        ...(status && { status })
      })
      .populate('room hotel_manager')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ booking_date: -1 });

      bookings.push(...hotelBookings.map(b => ({
        type: 'hotel',
        id: b._id,
        details: {
          room: b.room,
          check_in: b.check_in_date,
          check_out: b.check_out_date
        },
        status: b.status,
        total_price: b.total_price,
        booking_date: b.booking_date
      })));

      total += await RoomBooking.countDocuments({
        guest: touristId,
        ...(status && { status })
      });
    }

    if (!type || type === 'tour') {
      const tourBookings = await Booking.find({
        customer: touristId,
        service_type: 'tour_guide',
        ...(status && { status })
      })
      .populate('provider')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

      bookings.push(...tourBookings.map(b => ({
        type: 'tour',
        id: b._id,
        details: {
          guide: b.provider,
          date: b.booking_date,
          duration: b.details.duration_hours
        },
        status: b.status,
        total_price: b.total_amount,
        booking_date: b.createdAt
      })));

      total += await Booking.countDocuments({
        customer: touristId,
        service_type: 'tour_guide',
        ...(status && { status })
      });
    }

    if (!type || type === 'food') {
      const foodOrders = await FoodOrder.find({
        customer: touristId,
        ...(status && { order_status: status })
      })
      .populate('provider')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

      bookings.push(...foodOrders.map(o => ({
        type: 'food',
        id: o._id,
        details: {
          provider: o.provider,
          items: o.items,
          delivery_date: o.delivery_date
        },
        status: o.order_status,
        total_price: o.total_amount,
        booking_date: o.createdAt
      })));

      total += await FoodOrder.countDocuments({
        customer: touristId,
        ...(status && { order_status: status })
      });
    }

    if (!type || type === 'event') {
      const eventBookings = await EventBooking.find({
        attendee: touristId,
        ...(status && { booking_status: status })
      })
      .populate('event organizer')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

      bookings.push(...eventBookings.map(b => ({
        type: 'event',
        id: b._id,
        details: {
          event: b.event,
          tickets: b.number_of_tickets
        },
        status: b.booking_status,
        total_price: b.total_price,
        booking_date: b.createdAt
      })));

      total += await EventBooking.countDocuments({
        attendee: touristId,
        ...(status && { booking_status: status })
      });
    }

    // Sort bookings by date
    bookings.sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};