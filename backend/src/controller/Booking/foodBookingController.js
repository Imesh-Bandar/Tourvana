import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import User from '../../models/Auth/User.Model.js';
import { getDistance } from 'geolib';

/**
 * Create a new food booking
 */
export const createFoodBooking = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { 
      provider_id, 
      food_items, 
      delivery_address, 
      delivery_instructions, 
      preferred_delivery_time,
      special_requests 
    } = req.body;

    // Verify provider exists and is approved
    const provider = await User.findOne({
      _id: provider_id,
      primary_role: 'food_provider',
      'roles.food_provider.approval_status': 'approved'
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found or not approved'
      });
    }

    // Check if provider is within delivery range
    if (delivery_address.coordinates && provider.roles.food_provider.location.coordinates) {
      const distance = getDistance(
        delivery_address.coordinates,
        provider.roles.food_provider.location.coordinates
      ) / 1000; // Convert to kilometers

      if (distance > provider.roles.food_provider.service_radius) {
        return res.status(400).json({
          success: false,
          message: 'Delivery address is outside the provider\'s service area'
        });
      }
    }

    // Validate and calculate total amount
    let total_amount = 0;
    const validated_items = [];

    for (const item of food_items) {
      const foodItem = await FoodMenu.findOne({
        _id: item.item_id,
        provider_id: provider_id,
        is_available: true
      });

      if (!foodItem) {
        return res.status(404).json({
          success: false,
          message: `Food item with ID ${item.item_id} not found or not available`
        });
      }

      const item_total = parseFloat(foodItem.price) * item.quantity;
      total_amount += item_total;

      validated_items.push({
        item_id: item.item_id,
        quantity: item.quantity,
        price: foodItem.price
      });
    }

    // Create booking
    const booking = new FoodBooking({
      user_id,
      provider_id,
      food_items: validated_items,
      total_amount,
      delivery_address,
      delivery_instructions,
      preferred_delivery_time: new Date(preferred_delivery_time),
      special_requests
    });

    await booking.save();

    // Populate the booking with food item details
    await booking.populate('food_items.item_id', 'name description price image_url');

    res.status(201).json({
      success: true,
      message: 'Food booking created successfully',
      data: booking
    });

  } catch (error) {
    console.error('Food booking creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create food booking',
      error: error.message
    });
  }
};

/**
 * Get user's food bookings
 */
export const getUserFoodBookings = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const filter = { user_id };
    if (status) {
      filter.status = status;
    }

    const bookings = await FoodBooking.find(filter)
      .populate('provider_id', 'name roles.food_provider.business_name')
      .populate('food_items.item_id', 'name description price image_url')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await FoodBooking.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

/**
 * Get provider's food bookings
 */
export const getProviderFoodBookings = async (req, res) => {
  try {
    const provider_id = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const filter = { provider_id };
    if (status) {
      filter.status = status;
    }

    const bookings = await FoodBooking.find(filter)
      .populate('user_id', 'name email contact_number')
      .populate('food_items.item_id', 'name description price image_url')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await FoodBooking.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get provider bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

/**
 * Update booking status
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const { status, estimated_delivery_time } = req.body;
    const user_id = req.user.id;

    const booking = await FoodBooking.findOne({
      _id: booking_id,
      provider_id: user_id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or unauthorized'
      });
    }

    const updateData = { status };
    if (estimated_delivery_time) {
      updateData.estimated_delivery_time = new Date(estimated_delivery_time);
    }

    const updatedBooking = await FoodBooking.findByIdAndUpdate(
      booking_id,
      updateData,
      { new: true }
    ).populate('user_id', 'name email contact_number')
     .populate('food_items.item_id', 'name description price image_url');

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: updatedBooking
    });

  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status',
      error: error.message
    });
  }
};

/**
 * Cancel booking
 */
export const cancelBooking = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const { cancellation_reason } = req.body;
    const user_id = req.user.id;

    const booking = await FoodBooking.findOne({
      _id: booking_id,
      $or: [{ user_id }, { provider_id: user_id }]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or unauthorized'
      });
    }

    if (['delivered', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel this booking'
      });
    }

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason;
    booking.cancelled_by = user_id;
    booking.cancelled_at = new Date();

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });

  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
};

/**
 * Add rating and review
 */
export const addRatingReview = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const { rating, review } = req.body;
    const user_id = req.user.id;

    const booking = await FoodBooking.findOne({
      _id: booking_id,
      user_id: user_id,
      status: 'delivered'
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or not eligible for review'
      });
    }

    booking.rating = rating;
    booking.review = review;
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Rating and review added successfully',
      data: booking
    });

  } catch (error) {
    console.error('Add rating review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add rating and review',
      error: error.message
    });
  }
};

/**
 * Get booking details
 */
export const getBookingDetails = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const user_id = req.user.id;

    const booking = await FoodBooking.findOne({
      _id: booking_id,
      $or: [{ user_id }, { provider_id: user_id }]
    }).populate('user_id', 'name email contact_number')
      .populate('provider_id', 'name roles.food_provider.business_name')
      .populate('food_items.item_id', 'name description price image_url');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error('Get booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking details',
      error: error.message
    });
  }
};