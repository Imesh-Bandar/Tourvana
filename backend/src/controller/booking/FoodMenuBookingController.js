import FoodMenuBooking from '../../models/Booking/FoodMenuBooking.model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new food menu booking
 */
export const createFoodMenuBooking = async (req, res) => {
  try {
    const {
      provider_id,
      items,
      booking_date,
      delivery_time,
      service_type,
      delivery_address,
      location_notes,
      contact_name,
      contact_email,
      contact_phone,
      dietary_restrictions,
      allergies,
      special_requests,
      delivery_fee,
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

    // Validate provider
    const provider = await User.findById(provider_id);
    if (!provider || provider.primary_role !== 'food_provider') {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found'
      });
    }

    // Validate and calculate subtotal
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const menuItem = await FoodMenu.findById(item.menu_item_id);
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item ${item.menu_item_id} not found`
        });
      }

      if (!menuItem.is_available) {
        return res.status(400).json({
          success: false,
          message: `Menu item ${menuItem.name} is not available`
        });
      }

      const itemPrice = parseFloat(menuItem.price);
      subtotal += itemPrice * item.quantity;

      validatedItems.push({
        menu_item_id: menuItem._id,
        name: menuItem.name,
        quantity: item.quantity,
        price: itemPrice,
        special_instructions: item.special_instructions || ''
      });
    }

    // Create booking
    const booking = new FoodMenuBooking({
      tourist_id: req.user.userId,
      provider_id,
      items: validatedItems,
      booking_date,
      delivery_time,
      service_type: service_type || 'delivery',
      delivery_address,
      location_notes,
      contact_name,
      contact_email,
      contact_phone,
      dietary_restrictions,
      allergies,
      special_requests,
      subtotal,
      delivery_fee: delivery_fee || 0,
      tax: tax || 0,
      discount: discount || 0
    });

    booking.calculateTotal();
    await booking.save();

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Food Menu Booking',
        template: 'booking_request',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number,
          booking_date: new Date(booking_date).toLocaleDateString(),
          delivery_time,
          items: validatedItems,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Populate booking
    const populatedBooking = await FoodMenuBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number')
      .populate('items.menu_item_id', 'name category image_url');

    res.status(201).json({
      success: true,
      message: 'Food menu booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create food menu booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all food menu bookings for a tourist
 */
export const getTouristFoodMenuBookings = async (req, res) => {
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
      FoodMenuBooking.find(filter)
        .populate('provider_id', 'name email contact_number profile_picture')
        .populate('items.menu_item_id', 'name category image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodMenuBooking.countDocuments(filter)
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
    console.error('Get tourist food menu bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all food menu bookings for a provider
 */
export const getProviderFoodMenuBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { provider_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      FoodMenuBooking.find(filter)
        .populate('tourist_id', 'name email contact_number profile_picture')
        .populate('items.menu_item_id', 'name category image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodMenuBooking.countDocuments(filter)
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
    console.error('Get provider food menu bookings error:', error);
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
export const getFoodMenuBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await FoodMenuBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('provider_id', 'name email contact_number profile_picture')
      .populate('items.menu_item_id', 'name category image_url description');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isProvider = booking.provider_id._id.toString() === req.user.userId;

    if (!isTourist && !isProvider) {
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
    console.error('Get food menu booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Provider accepts a booking
 */
export const acceptFoodMenuBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { provider_response, estimated_preparation_time } = req.body;

    const booking = await FoodMenuBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be accepted'
      });
    }

    booking.status = 'accepted';
    booking.provider_response = provider_response || '';
    booking.estimated_preparation_time = estimated_preparation_time || '';
    booking.response_date = new Date();
    booking.accepted_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Food Menu Booking Accepted',
        template: 'booking_accepted',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number,
          provider_response,
          estimated_preparation_time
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
    console.error('Accept food menu booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Accept failed'
    });
  }
};

/**
 * Provider confirms a booking
 */
export const confirmFoodMenuBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { provider_response } = req.body;

    const booking = await FoodMenuBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId,
      status: 'accepted'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be confirmed'
      });
    }

    booking.status = 'confirmed';
    booking.provider_response = provider_response || booking.provider_response;
    booking.confirmed_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Food Menu Booking Confirmed',
        template: 'booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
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
    console.error('Confirm food menu booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Confirm failed'
    });
  }
};

/**
 * Provider rejects a booking
 */
export const rejectFoodMenuBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { provider_response } = req.body;

    const booking = await FoodMenuBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be rejected'
      });
    }

    booking.status = 'rejected';
    booking.provider_response = provider_response || 'Booking not available';
    booking.response_date = new Date();
    booking.rejected_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Food Menu Booking Update',
        template: 'booking_rejected',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number,
          provider_response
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
    console.error('Reject food menu booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Reject failed'
    });
  }
};

/**
 * Update booking status (preparing, ready, delivered, completed)
 */
export const updateFoodMenuBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const validStatuses = ['preparing', 'ready', 'delivered', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const booking = await FoodMenuBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.status = status;
    
    // Update corresponding timestamp
    switch(status) {
      case 'preparing':
        booking.prepared_at = new Date();
        break;
      case 'delivered':
        booking.delivered_at = new Date();
        break;
      case 'completed':
        booking.completed_at = new Date();
        break;
    }

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: `Booking Status Update - ${status}`,
        template: 'booking_status_update',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number,
          status: status.replace('_', ' ')
        }
      });
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Update food menu booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Cancel a booking (tourist or provider)
 */
export const cancelFoodMenuBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await FoodMenuBooking.findById(bookingId)
      .populate('tourist_id', 'name email')
      .populate('provider_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isProvider = booking.provider_id._id.toString() === req.user.userId;

    if (!isTourist && !isProvider) {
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

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;

    await booking.save();

    // Send notification to the other party
    const recipient = isTourist ? booking.provider_id : booking.tourist_id;
    const cancelledBy = isTourist ? booking.tourist_id.name : booking.provider_id.name;

    try {
      await sendEmail({
        to: recipient.email,
        subject: 'Booking Cancelled',
        template: 'booking_cancelled',
        data: {
          recipient_name: recipient.name,
          cancelled_by: cancelledBy,
          booking_number: booking.booking_number,
          cancellation_reason: booking.cancellation_reason
        }
      });
    } catch (emailError) {
      console.error('Failed to send cancellation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Cancel food menu booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

export default {
  createFoodMenuBooking,
  getTouristFoodMenuBookings,
  getProviderFoodMenuBookings,
  getFoodMenuBookingDetails,
  acceptFoodMenuBooking,
  confirmFoodMenuBooking,
  rejectFoodMenuBooking,
  updateFoodMenuBookingStatus,
  cancelFoodMenuBooking
};
