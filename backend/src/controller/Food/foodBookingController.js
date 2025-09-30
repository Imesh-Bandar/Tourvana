import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import FoodPackage from '../../models/Food/FoodPackages.Model.js';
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
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create bookings'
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

    // Validate and calculate items total
    let subtotal = 0;
    const validatedItems = [];

    if (items && items.length > 0) {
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
            message: `Menu item "${menuItem.name}" is not available`
          });
        }

        const itemPrice = parseFloat(menuItem.price) * item.quantity;
        subtotal += itemPrice;

        validatedItems.push({
          menu_item_id: menuItem._id,
          name: menuItem.name,
          quantity: item.quantity,
          price: parseFloat(menuItem.price),
          special_instructions: item.special_instructions || ''
        });
      }
    }

    // If package is selected, add package price
    if (package_id) {
      const foodPackage = await FoodPackage.findById(package_id);
      if (!foodPackage) {
        return res.status(404).json({
          success: false,
          message: 'Food package not found'
        });
      }
      subtotal += parseFloat(foodPackage.price);
    }

    // Calculate total
    const total_amount = subtotal + (delivery_fee || 0) + (tax || 0) - (discount || 0);

    // Create booking
    const booking = new FoodBooking({
      tourist_id: req.user.userId,
      provider_id,
      items: validatedItems,
      package_id: package_id || undefined,
      booking_date: new Date(booking_date),
      delivery_time,
      service_type,
      delivery_address: delivery_address || {},
      location_notes: location_notes || '',
      contact_name,
      contact_email,
      contact_phone,
      dietary_restrictions: dietary_restrictions || [],
      allergies: allergies || [],
      special_requests: special_requests || '',
      subtotal,
      delivery_fee: delivery_fee || 0,
      tax: tax || 0,
      discount: discount || 0,
      total_amount
    });

    await booking.save();

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Food Order Received',
        template: 'food_order_notification',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          order_number: booking.order_number,
          booking_date: booking.booking_date.toLocaleDateString(),
          delivery_time: booking.delivery_time,
          total_amount: booking.total_amount,
          items: validatedItems
        }
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await FoodBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number roles')
      .populate('items.menu_item_id')
      .populate('package_id');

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
        .populate('provider_id', 'name email contact_number profile_picture roles')
        .populate('items.menu_item_id')
        .populate('package_id')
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
        .populate('tourist_id', 'name email contact_number profile_picture')
        .populate('items.menu_item_id')
        .populate('package_id')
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
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('provider_id', 'name email contact_number profile_picture roles')
      .populate('items.menu_item_id')
      .populate('package_id');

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
          provider_response,
          estimated_preparation_time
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
    try {
      await sendEmail({
        to: recipient.email,
        subject: 'Food Order Cancelled',
        template: 'food_order_cancelled',
        data: {
          recipient_name: recipient.name,
          order_number: booking.order_number,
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

    if (booking.status !== 'completed' && booking.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'You can only review completed orders'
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
  getTouristFoodBookings,
  getProviderFoodBookings,
  getFoodBookingDetails,
  updateFoodBookingStatus,
  cancelFoodBooking,
  addFoodBookingReview
};