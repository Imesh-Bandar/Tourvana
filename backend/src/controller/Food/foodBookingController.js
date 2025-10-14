import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import FoodItem from '../../models/Food/FoodMenu.Model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new food booking
 */
export const createFoodBooking = async (req, res) => {
  try {
    const {
      provider_id,
      items,
      package_id,
      booking_date,
      delivery_time,
      service_type,
      delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_restrictions,
      allergies,
      delivery_fee,
      tax
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create food bookings'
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

    // Calculate subtotal from items
    let subtotal = 0;
    const bookingItems = [];

    for (const item of items) {
      const foodItem = await FoodItem.findById(item.menu_item_id);
      if (!foodItem) {
        return res.status(404).json({
          success: false,
          message: `Food item not found: ${item.menu_item_id}`
        });
      }

      if (!foodItem.is_available) {
        return res.status(400).json({
          success: false,
          message: `Food item "${foodItem.name}" is not available`
        });
      }

      const itemTotal = foodItem.price * item.quantity;
      subtotal += itemTotal;

      bookingItems.push({
        menu_item_id: foodItem._id,
        name: foodItem.name,
        quantity: item.quantity,
        price: foodItem.price,
        special_instructions: item.special_instructions || ''
      });
    }

    // Calculate total
    const totalAmount = subtotal + (delivery_fee || 0) + (tax || 0);

    // Create booking
    const booking = new FoodBooking({
      tourist_id: req.user.userId,
      provider_id,
      items: bookingItems,
      package_id,
      booking_date,
      delivery_time,
      service_type: service_type || 'delivery',
      delivery_address: typeof delivery_address === 'string'
        ? { street: delivery_address }
        : delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      special_requests: special_requests || '',
      dietary_restrictions: dietary_restrictions || [],
      allergies: allergies || [],
      subtotal,
      delivery_fee: delivery_fee || 0,
      tax: tax || 0,
      total_amount: totalAmount
    });

    await booking.save();

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Food Order',
        template: 'food_order_notification',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          order_number: booking.order_number,
          total_amount: totalAmount,
          delivery_date: booking_date,
          delivery_time
        }
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await FoodBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number roles')
      .populate('items.menu_item_id', 'name description image_url');

    res.status(201).json({
      success: true,
      message: 'Food booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create food booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating food booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Create a menu item booking
 */
export const createMenuBooking = async (req, res) => {
  try {
    const {
      food_provider_id,
      provider_id,
      menu_item_id,
      quantity,
      booking_date,
      delivery_time,
      delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create menu bookings'
      });
    }

    // Validate provider
    const provider = await User.findById(food_provider_id || provider_id);
    if (!provider || provider.primary_role !== 'food_provider') {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found'
      });
    }

    // Validate menu item
    const menuItem = await FoodItem.findById(menu_item_id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    if (!menuItem.is_available) {
      return res.status(400).json({
        success: false,
        message: `Menu item "${menuItem.name}" is not available`
      });
    }

    // Calculate total
    const subtotal = menuItem.price * quantity;
    const delivery_fee = 0; // You can make this configurable
    const tax = subtotal * 0.1; // 10% tax - make configurable
    const totalAmount = subtotal + delivery_fee + tax;

    // Create booking
    const booking = new FoodBooking({
      tourist_id: req.user.userId,
      provider_id: food_provider_id || provider_id,
      items: [{
        menu_item_id: menuItem._id,
        name: menuItem.name,
        quantity: quantity,
        price: menuItem.price,
        special_instructions: special_requests || ''
      }],
      booking_date,
      delivery_time,
      service_type: 'delivery',
      delivery_address: typeof delivery_address === 'string'
        ? { street: delivery_address }
        : delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      special_requests: special_requests || '',
      subtotal,
      delivery_fee,
      tax,
      total_amount: totalAmount
    });

    await booking.save();

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Menu Item Order',
        template: 'food_order_notification',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          order_number: booking.order_number,
          total_amount: totalAmount,
          delivery_date: booking_date,
          delivery_time
        }
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await FoodBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number roles')
      .populate('items.menu_item_id', 'name description image_url');

    res.status(201).json({
      success: true,
      message: 'Menu booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create menu booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating menu booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all food bookings for a tourist
 */
export const getTouristFoodBookings = async (req, res) => {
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
      FoodBooking.find(filter)
        .populate('provider_id', 'name email contact_number roles')
        .populate('items.menu_item_id', 'name image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodBooking.countDocuments(filter)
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
    console.error('Get tourist food bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all food bookings for a provider
 */
export const getProviderFoodBookings = async (req, res) => {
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
      FoodBooking.find(filter)
        .populate('tourist_id', 'name email contact_number')
        .populate('items.menu_item_id', 'name image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodBooking.countDocuments(filter)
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
    console.error('Get provider food bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get food booking details by ID
 */
export const getFoodBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await FoodBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number roles')
      .populate('items.menu_item_id', 'name description image_url price');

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
        message: 'You are not authorized to view this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: { booking }
    });

  } catch (error) {
    console.error('Get food booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Update food booking status (Provider)
 */
export const updateFoodBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, provider_response, estimated_preparation_time } = req.body;

    const booking = await FoodBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Update status
    booking.status = status;
    if (provider_response) {
      booking.provider_response = provider_response;
      booking.response_date = new Date();
    }

    if (estimated_preparation_time) {
      booking.estimated_preparation_time = estimated_preparation_time;
    }

    if (status === 'confirmed') {
      booking.confirmed_at = new Date();
    } else if (status === 'preparing') {
      booking.prepared_at = new Date();
    } else if (status === 'delivered') {
      booking.delivered_at = new Date();
    }

    await booking.save();

    // Send notification email to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: `Food Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        template: 'food_order_status_update',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          order_number: booking.order_number,
          status,
          provider_response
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
    console.error('Update food booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Cancel food booking
 */
export const cancelFoodBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await FoodBooking.findById(bookingId)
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
        message: 'You are not authorized to cancel this booking'
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled (already preparing or delivered)'
      });
    }

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Cancel food booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

/**
 * Add review to food booking
 */
export const addFoodBookingReview = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { rating, review } = req.body;

    const booking = await FoodBooking.findOne({
      _id: bookingId,
      tourist_id: req.user.userId
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'You can only review delivered orders'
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
    console.error('Add food booking review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Review failed'
    });
  }
};

export default {
  createFoodBooking,
  createMenuBooking,
  getTouristFoodBookings,
  getProviderFoodBookings,
  getFoodBookingDetails,
  updateFoodBookingStatus,
  cancelFoodBooking,
  addFoodBookingReview
};