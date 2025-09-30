import TourGuideBooking from "../../models/Booking/TourGuideBooking.model.js";
import HotelBooking from "../../models/Booking/HotelBooking.model.js";
import FoodOrder from "../../models/Food/FoodOrder.Model.js";
import EventBooking from "../../models/EventBookings/EventBooking.js";
import User from "../../models/Auth/User.Model.js";
import { sendEmail } from "../../mail/email.js";
import { bookingConfirmationTemplate, newBookingNotificationTemplate } from "../../mail/mailTemplate.js";

// Create Tour Guide Booking
export const createTourBooking = async (req, res) => {
  try {
    const {
      provider_id,
      booking_date,
      booking_time,
      number_of_people,
      duration_hours,
      location,
      contact_number,
      special_requests
    } = req.body;

    const tourist_id = req.user.id;

    // Verify provider exists and is a tour guide
    const provider = await User.findById(provider_id);
    if (!provider || provider.role !== 'tour_guide') {
      return res.status(404).json({
        success: false,
        message: "Tour guide not found"
      });
    }

    // Calculate total amount
    const hourlyRate = provider.roles?.tour_guide?.hourly_rate || 0;
    const totalAmount = hourlyRate * duration_hours;

    // Create booking
    const booking = new TourGuideBooking({
      tour_guide_id: provider_id,
      tourist_id,
      booking_date,
      booking_time,
      number_of_people,
      duration_hours,
      location,
      contact_number,
      special_requests,
      total_amount: totalAmount,
      status: 'pending'
    });

    await booking.save();

    // Populate booking with user details
    await booking.populate('tourist_id', 'name email contact_number');
    await booking.populate('tour_guide_id', 'name email contact_number');

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Booking Request',
        html: newBookingNotificationTemplate({
          providerName: provider.name,
          touristName: booking.tourist_id.name,
          bookingType: 'Tour Guide',
          bookingDate: new Date(booking_date).toLocaleDateString(),
          bookingTime: booking_time,
          details: `${number_of_people} people for ${duration_hours} hours at ${location}`,
          bookingId: booking._id
        })
      });
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
      // Don't fail the booking if email fails
    }

    res.status(201).json({
      success: true,
      message: "Tour booking created successfully",
      booking
    });
  } catch (error) {
    console.error('Error creating tour booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create booking"
    });
  }
};

// Create Food Order
export const createFoodOrder = async (req, res) => {
  try {
    const {
      provider_id,
      delivery_address,
      items,
      special_requests
    } = req.body;

    const tourist_id = req.user.id;

    // Verify provider exists and is a food provider
    const provider = await User.findById(provider_id);
    if (!provider || provider.role !== 'food_provider') {
      return res.status(404).json({
        success: false,
        message: "Food provider not found"
      });
    }

    // Calculate total amount from items
    const totalAmount = items.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    // Create order
    const order = new FoodOrder({
      tourist_id,
      provider_id,
      delivery_address,
      items,
      special_instructions: special_requests,
      total_amount: totalAmount,
      status: 'pending'
    });

    await order.save();

    // Populate order
    await order.populate('tourist_id', 'name email contact_number');
    await order.populate('provider_id', 'name email contact_number');

    // Send notification
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Food Order',
        html: newBookingNotificationTemplate({
          providerName: provider.name,
          touristName: order.tourist_id.name,
          bookingType: 'Food Order',
          bookingDate: new Date().toLocaleDateString(),
          details: `${items.length} items - Total: $${totalAmount.toFixed(2)}`,
          bookingId: order._id
        })
      });
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: "Food order created successfully",
      order
    });
  } catch (error) {
    console.error('Error creating food order:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create order"
    });
  }
};

// Create Hotel Booking
export const createHotelBooking = async (req, res) => {
  try {
    const {
      provider_id,
      check_in_date,
      check_out_date,
      room_type,
      number_of_guests,
      contact_number,
      special_requests
    } = req.body;

    const tourist_id = req.user.id;

    // Verify provider exists and is a hotel manager
    const provider = await User.findById(provider_id);
    if (!provider || provider.role !== 'hotel_manager') {
      return res.status(404).json({
        success: false,
        message: "Hotel not found"
      });
    }

    // Create booking
    const booking = new HotelBooking({
      hotel_manager_id: provider_id,
      tourist_id,
      check_in_date,
      check_out_date,
      room_type,
      number_of_guests,
      contact_number,
      special_requests,
      status: 'pending'
    });

    await booking.save();

    // Populate booking
    await booking.populate('tourist_id', 'name email contact_number');
    await booking.populate('hotel_manager_id', 'name email contact_number');

    // Send notification
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Hotel Booking Request',
        html: newBookingNotificationTemplate({
          providerName: provider.name,
          touristName: booking.tourist_id.name,
          bookingType: 'Hotel Booking',
          bookingDate: new Date(check_in_date).toLocaleDateString(),
          details: `${room_type} room for ${number_of_guests} guests - Check-in: ${new Date(check_in_date).toLocaleDateString()}, Check-out: ${new Date(check_out_date).toLocaleDateString()}`,
          bookingId: booking._id
        })
      });
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: "Hotel booking created successfully",
      booking
    });
  } catch (error) {
    console.error('Error creating hotel booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create booking"
    });
  }
};

// Create Event Booking
export const createEventBooking = async (req, res) => {
  try {
    const {
      provider_id,
      event_id,
      event_date,
      event_type,
      expected_guests,
      location,
      contact_number,
      special_requests
    } = req.body;

    const tourist_id = req.user.id;

    // Verify provider exists and is an event manager
    const provider = await User.findById(provider_id);
    if (!provider || provider.role !== 'event_manager') {
      return res.status(404).json({
        success: false,
        message: "Event manager not found"
      });
    }

    // Create booking (using existing EventBooking model)
    const booking = new EventBooking({
      event_id: event_id || provider_id, // Use event_id if provided, otherwise provider_id
      user_id: tourist_id,
      status: 'pending'
    });

    await booking.save();

    // Populate booking
    await booking.populate('user_id', 'name email contact_number');
    await booking.populate('event_id', 'name email contact_number');

    // Send notification
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Event Booking Request',
        html: newBookingNotificationTemplate({
          providerName: provider.name,
          touristName: booking.user_id.name,
          bookingType: 'Event Booking',
          bookingDate: event_date ? new Date(event_date).toLocaleDateString() : 'TBD',
          details: event_type ? `${event_type} - ${expected_guests} expected guests` : 'Event booking request',
          bookingId: booking._id
        })
      });
    } catch (emailError) {
      console.error('Failed to send email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: "Event booking created successfully",
      booking
    });
  } catch (error) {
    console.error('Error creating event booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to create booking"
    });
  }
};

// Get My Bookings (for tourists)
export const getMyBookings = async (req, res) => {
  try {
    const tourist_id = req.user.id;
    const { status, type } = req.query;

    const filter = { tourist_id };
    if (status) filter.status = status;

    // Fetch all booking types
    const tourBookings = await TourGuideBooking.find(filter)
      .populate('tour_guide_id', 'name email profile_picture roles')
      .sort({ createdAt: -1 });

    const hotelBookings = await HotelBooking.find({ tourist_id, ...(status && { status }) })
      .populate('hotel_manager_id', 'name email profile_picture roles')
      .sort({ createdAt: -1 });

    const foodOrders = await FoodOrder.find({ tourist_id, ...(status && { status }) })
      .populate('provider_id', 'name email profile_picture roles')
      .sort({ createdAt: -1 });

    const eventBookings = await EventBooking.find({ user_id: tourist_id, ...(status && { status }) })
      .populate('event_id', 'name email profile_picture roles')
      .sort({ createdAt: -1 });

    // Combine and format bookings
    const allBookings = [
      ...tourBookings.map(b => ({ ...b.toObject(), booking_type: 'tour_guide' })),
      ...hotelBookings.map(b => ({ ...b.toObject(), booking_type: 'hotel' })),
      ...foodOrders.map(b => ({ ...b.toObject(), booking_type: 'food' })),
      ...eventBookings.map(b => ({ ...b.toObject(), booking_type: 'event' }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({
      success: true,
      bookings: allBookings,
      count: allBookings.length
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch bookings"
    });
  }
};

// Get Booking Details
export const getBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const tourist_id = req.user.id;

    // Try to find in all booking collections
    let booking = await TourGuideBooking.findOne({ _id: bookingId, tourist_id })
      .populate('tour_guide_id', 'name email contact_number profile_picture');

    if (!booking) {
      booking = await HotelBooking.findOne({ _id: bookingId, tourist_id })
        .populate('hotel_manager_id', 'name email contact_number profile_picture');
    }

    if (!booking) {
      booking = await FoodOrder.findOne({ _id: bookingId, tourist_id })
        .populate('provider_id', 'name email contact_number profile_picture');
    }

    if (!booking) {
      booking = await EventBooking.findOne({ _id: bookingId, user_id: tourist_id })
        .populate('event_id', 'name email contact_number profile_picture');
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    console.error('Error fetching booking details:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch booking details"
    });
  }
};

// Update Booking
export const updateBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const tourist_id = req.user.id;
    const updates = req.body;

    // Try to find and update in all booking collections
    let booking = await TourGuideBooking.findOneAndUpdate(
      { _id: bookingId, tourist_id },
      updates,
      { new: true }
    );

    if (!booking) {
      booking = await HotelBooking.findOneAndUpdate(
        { _id: bookingId, tourist_id },
        updates,
        { new: true }
      );
    }

    if (!booking) {
      booking = await FoodOrder.findOneAndUpdate(
        { _id: bookingId, tourist_id },
        updates,
        { new: true }
      );
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking updated successfully",
      booking
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update booking"
    });
  }
};

// Cancel Booking
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const tourist_id = req.user.id;

    // Try to find and cancel in all booking collections
    let booking = await TourGuideBooking.findOneAndUpdate(
      { _id: bookingId, tourist_id },
      { 
        status: 'cancelled',
        cancelled_by: 'tourist',
        cancelled_at: new Date()
      },
      { new: true }
    );

    if (!booking) {
      booking = await HotelBooking.findOneAndUpdate(
        { _id: bookingId, tourist_id },
        { 
          status: 'cancelled',
          cancelled_by: 'tourist',
          cancelled_at: new Date()
        },
        { new: true }
      );
    }

    if (!booking) {
      booking = await FoodOrder.findOneAndUpdate(
        { _id: bookingId, tourist_id },
        { status: 'cancelled' },
        { new: true }
      );
    }

    if (!booking) {
      booking = await EventBooking.findOneAndUpdate(
        { _id: bookingId, user_id: tourist_id },
        { status: 'cancelled' },
        { new: true }
      );
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to cancel booking"
    });
  }
};