import FoodBooking from "../../models/Food/FoodBooking.Model.js";
import FoodProvider from "../../models/Food/FoodProvider.Model.js";
import FoodMenu from "../../models/Food/FoodMenu.Model.js";
import stripe from "../../config/stripe.config.js";
import mongoose from "mongoose";

/**
 * Create a new food booking
 */
export const createBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      provider_id,
      items,
      delivery_location,
      delivery_type = 'delivery',
      scheduled_time,
      customer_notes,
      tip_amount = 0
    } = req.body;

    const customerId = req.user._id;

    // Validate provider
    const provider = await FoodProvider.findById(provider_id);
    if (!provider || !provider.is_active) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Provider not found or inactive"
      });
    }

    // Check if provider delivers to location (for delivery orders)
    if (delivery_type === 'delivery') {
      const deliversToLocation = provider.deliversTo(delivery_location.coordinates);
      if (!deliversToLocation) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: "Provider does not deliver to this location"
        });
      }
    }

    // Validate and calculate items total
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const menuItem = await FoodMenu.findById(item.item_id);
      if (!menuItem || !menuItem.is_available) {
        await session.abortTransaction();
        return res.status(400).json({
          success: false,
          message: `Item ${item.name || item.item_id} is not available`
        });
      }

      const itemTotal = parseFloat(menuItem.price) * item.quantity;
      subtotal += itemTotal;

      validatedItems.push({
        item_id: menuItem._id,
        name: menuItem.name,
        quantity: item.quantity,
        price: parseFloat(menuItem.price),
        special_instructions: item.special_instructions
      });
    }

    // Calculate fees and total
    const deliveryFee = delivery_type === 'delivery' ? provider.delivery_fee : 0;
    const taxRate = 0.08; // 8% tax rate, adjust as needed
    const taxAmount = subtotal * taxRate;
    const totalAmount = subtotal + deliveryFee + taxAmount + tip_amount;

    // Check minimum order amount
    if (subtotal < provider.minimum_order) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ${provider.minimum_order}`
      });
    }

    // Calculate estimated delivery time
    const scheduledDate = new Date(scheduled_time);
    const estimatedDeliveryTime = new Date(scheduledDate.getTime() + provider.preparation_time * 60000);

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalAmount * 100),
      currency: 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        customer_id: customerId.toString(),
        provider_id: provider_id
      }
    });

    // Create booking
    const booking = new FoodBooking({
      customer_id: customerId,
      provider_id: provider._id,
      items: validatedItems,
      delivery_location: delivery_location,
      delivery_type: delivery_type,
      scheduled_time: scheduledDate,
      estimated_delivery_time: estimatedDeliveryTime,
      subtotal: subtotal,
      delivery_fee: deliveryFee,
      tax_amount: taxAmount,
      tip_amount: tip_amount,
      total_amount: totalAmount,
      payment_details: {
        stripe_payment_intent_id: paymentIntent.id,
        amount: totalAmount,
        currency: 'usd',
        status: 'pending',
        payment_method: 'card'
      },
      status: 'pending',
      customer_notes: customer_notes
    });

    await booking.save({ session });
    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: {
        booking_id: booking._id,
        booking_number: booking.booking_number,
        payment_client_secret: paymentIntent.client_secret,
        total_amount: totalAmount,
        estimated_delivery_time: estimatedDeliveryTime
      }
    });
  } catch (error) {
    await session.abortTransaction();
    console.error("Create booking error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create booking",
      error: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Get booking details
 */
export const getBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user._id;

    const booking = await FoodBooking.findById(bookingId)
      .populate('provider_id', 'business_name phone_number email location')
      .populate('customer_id', 'name email contact_number');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check authorization
    const provider = await FoodProvider.findOne({ user_id: userId });
    const isProvider = provider && booking.provider_id._id.equals(provider._id);
    const isCustomer = booking.customer_id._id.equals(userId);

    if (!isCustomer && !isProvider && req.user.primary_role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this booking"
      });
    }

    return res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error("Get booking details error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get booking details",
      error: error.message
    });
  }
};

/**
 * Update booking status
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, note } = req.body;
    const userId = req.user._id;

    const validStatuses = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status"
      });
    }

    const booking = await FoodBooking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check authorization
    const provider = await FoodProvider.findOne({ user_id: userId });
    const isProvider = provider && booking.provider_id.equals(provider._id);
    const isCustomer = booking.customer_id.equals(userId);

    // Customers can only cancel
    if (isCustomer && status !== 'cancelled') {
      return res.status(403).json({
        success: false,
        message: "Customers can only cancel bookings"
      });
    }

    // Providers can update any status except customer cancellation
    if (!isProvider && !isCustomer && req.user.primary_role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this booking"
      });
    }

    // Handle cancellation
    if (status === 'cancelled') {
      booking.cancelled_by = userId;
      booking.cancelled_at = new Date();
      booking.cancellation_reason = note;

      // Process refund if payment was made
      if (booking.payment_details.status === 'succeeded') {
        const refund = await stripe.refunds.create({
          payment_intent: booking.payment_details.stripe_payment_intent_id,
          reason: 'requested_by_customer'
        });
        
        booking.payment_details.status = 'refunded';
        booking.payment_details.refund_amount = booking.total_amount;
      }
    }

    // Update status
    booking.status = status;
    
    // Add to status history
    booking.status_history.push({
      status: status,
      timestamp: new Date(),
      note: note,
      updated_by: userId
    });

    // Set actual delivery time if delivered
    if (status === 'delivered') {
      booking.actual_delivery_time = new Date();
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      data: {
        booking_id: booking._id,
        booking_number: booking.booking_number,
        status: booking.status
      }
    });
  } catch (error) {
    console.error("Update booking status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
      error: error.message
    });
  }
};

/**
 * Get customer's booking history
 */
export const getCustomerBookings = async (req, res) => {
  try {
    const customerId = req.user._id;
    const { status, page = 1, limit = 20 } = req.query;

    const query = { customer_id: customerId };
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await FoodBooking.find(query)
      .populate('provider_id', 'business_name location images')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodBooking.countDocuments(query);

    return res.status(200).json({
      success: true,
      data: {
        bookings: bookings,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error("Get customer bookings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get bookings",
      error: error.message
    });
  }
};

/**
 * Get provider's bookings
 */
export const getProviderBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, date, page = 1, limit = 20 } = req.query;

    // Get provider profile
    const provider = await FoodProvider.findOne({ user_id: userId });
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    const query = { provider_id: provider._id };
    
    if (status) {
      query.status = status;
    }

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.created_at = { $gte: startDate, $lte: endDate };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await FoodBooking.find(query)
      .populate('customer_id', 'name email contact_number')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodBooking.countDocuments(query);

    // Get statistics
    const stats = await FoodBooking.aggregate([
      { $match: { provider_id: provider._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statistics = stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    return res.status(200).json({
      success: true,
      data: {
        bookings: bookings,
        statistics: statistics,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error("Get provider bookings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get bookings",
      error: error.message
    });
  }
};

/**
 * Add rating and review to a booking
 */
export const addBookingReview = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const {
      food_quality,
      delivery_service,
      overall,
      review
    } = req.body;

    const customerId = req.user._id;

    const booking = await FoodBooking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check if customer owns this booking
    if (!booking.customer_id.equals(customerId)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to review this booking"
      });
    }

    // Check if booking is delivered
    if (booking.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: "Can only review delivered bookings"
      });
    }

    // Check if already reviewed
    if (booking.rating && booking.rating.overall) {
      return res.status(400).json({
        success: false,
        message: "Booking already reviewed"
      });
    }

    // Update booking with rating
    booking.rating = {
      food_quality: food_quality,
      delivery_service: delivery_service,
      overall: overall,
      review: review,
      reviewed_at: new Date()
    };

    await booking.save();

    // Update provider's average rating
    const providerRatings = await FoodBooking.aggregate([
      {
        $match: {
          provider_id: booking.provider_id,
          'rating.overall': { $exists: true }
        }
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating.overall' },
          count: { $sum: 1 }
        }
      }
    ]);

    if (providerRatings.length > 0) {
      await FoodProvider.findByIdAndUpdate(booking.provider_id, {
        'rating.average': providerRatings[0].avgRating,
        'rating.count': providerRatings[0].count
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review added successfully",
      data: {
        booking_id: booking._id,
        rating: booking.rating
      }
    });
  } catch (error) {
    console.error("Add booking review error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add review",
      error: error.message
    });
  }
};

/**
 * Get booking analytics for provider
 */
export const getBookingAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const { start_date, end_date } = req.query;

    // Get provider profile
    const provider = await FoodProvider.findOne({ user_id: userId });
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    const matchQuery = { provider_id: provider._id };

    if (start_date && end_date) {
      matchQuery.created_at = {
        $gte: new Date(start_date),
        $lte: new Date(end_date)
      };
    }

    // Get analytics
    const analytics = await FoodBooking.aggregate([
      { $match: matchQuery },
      {
        $facet: {
          // Total revenue
          revenue: [
            {
              $match: {
                status: { $in: ['delivered', 'ready'] },
                'payment_details.status': 'succeeded'
              }
            },
            {
              $group: {
                _id: null,
                total: { $sum: '$total_amount' },
                count: { $sum: 1 }
              }
            }
          ],
          // Orders by status
          statusBreakdown: [
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 }
              }
            }
          ],
          // Daily orders
          dailyOrders: [
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$created_at'
                  }
                },
                count: { $sum: 1 },
                revenue: { $sum: '$total_amount' }
              }
            },
            { $sort: { _id: 1 } }
          ],
          // Popular items
          popularItems: [
            { $unwind: '$items' },
            {
              $group: {
                _id: '$items.name',
                count: { $sum: '$items.quantity' },
                revenue: {
                  $sum: {
                    $multiply: ['$items.price', '$items.quantity']
                  }
                }
              }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
          ],
          // Average metrics
          metrics: [
            {
              $group: {
                _id: null,
                avgOrderValue: { $avg: '$total_amount' },
                avgDeliveryTime: {
                  $avg: {
                    $subtract: ['$actual_delivery_time', '$scheduled_time']
                  }
                },
                totalOrders: { $sum: 1 }
              }
            }
          ]
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: analytics[0]
    });
  } catch (error) {
    console.error("Get booking analytics error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get analytics",
      error: error.message
    });
  }
};

export default {
  createBooking,
  getBookingDetails,
  updateBookingStatus,
  getCustomerBookings,
  getProviderBookings,
  addBookingReview,
  getBookingAnalytics
};