import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import MealPackage from '../../models/Food/FoodPackages.Model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail as sendNotificationEmail } from '../../mail/email.js';
import { createNotification } from '../../services/notificationService.js';

/**
 * Create a new food order
 */
export const createFoodOrder = async (req, res) => {
  try {
    const {
      food_provider_id,
      items,
      delivery_address,
      delivery_date,
      delivery_time,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      dietary_restrictions
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create food orders'
      });
    }

    // Validate food provider
    const foodProvider = await User.findById(food_provider_id);
    if (!foodProvider || foodProvider.primary_role !== 'food_provider') {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found'
      });
    }

    // Validate delivery date
    const deliveryDate = new Date(delivery_date);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    if (deliveryDate < tomorrow) {
      return res.status(400).json({
        success: false,
        message: 'Delivery date must be at least tomorrow'
      });
    }

    // Validate and process items
    const processedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const menuItem = await FoodMenu.findById(item.menu_item_id);
      if (!menuItem) {
        return res.status(400).json({
          success: false,
          message: `Menu item not found: ${item.menu_item_id}`
        });
      }

      if (!menuItem.is_available) {
        return res.status(400).json({
          success: false,
          message: `Menu item is not available: ${menuItem.name}`
        });
      }

      const itemSubtotal = parseFloat(menuItem.price) * item.quantity;
      processedItems.push({
        menu_item_id: item.menu_item_id,
        quantity: item.quantity,
        price_per_item: parseFloat(menuItem.price),
        subtotal: itemSubtotal
      });
      subtotal += itemSubtotal;
    }

    // Create food booking
    const foodBooking = new FoodBooking({
      tourist_id: req.user.userId,
      food_provider_id,
      items: processedItems,
      delivery_address,
      delivery_date: deliveryDate,
      delivery_time,
      contact_name,
      contact_email,
      contact_phone,
      subtotal,
      delivery_fee: 5.00, // Fixed delivery fee
      special_requests: special_requests || '',
      dietary_restrictions: dietary_restrictions || []
    });

    // Calculate total
    foodBooking.calculateTotal();
    await foodBooking.save();

    // Send notification to food provider
    try {
      await sendNotificationEmail({
        to: foodProvider.email,
        subject: 'New Food Order',
        template: 'food_order_notification',
        data: {
          provider_name: foodProvider.name,
          tourist_name: tourist.name,
          order_id: foodBooking.booking_id,
          delivery_date: deliveryDate.toLocaleDateString(),
          delivery_time,
          total_amount: foodBooking.total_amount,
          items_count: processedItems.length
        }
      });
    } catch (emailError) {
      console.error('Failed to send order notification:', emailError);
    }

    // Populate the response
    const populatedOrder = await FoodBooking.findById(foodBooking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('food_provider_id', 'name email contact_number')
      .populate('items.menu_item_id', 'name description category');

    res.status(201).json({
      success: true,
      message: 'Food order created successfully',
      data: {
        booking_id: foodBooking.booking_id,
        order: populatedOrder
      }
    });

  } catch (error) {
    console.error('Create food order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating food order',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Order creation failed'
    });
  }
};

/**
 * Get tourist's food orders
 */
export const getTouristFoodOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { tourist_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [orders, totalCount] = await Promise.all([
      FoodBooking.find(filter)
        .populate('food_provider_id', 'name email contact_number roles')
        .populate('items.menu_item_id', 'name description category image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodBooking.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get tourist food orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food orders',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get food provider's orders
 */
export const getProviderFoodOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { food_provider_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [orders, totalCount] = await Promise.all([
      FoodBooking.find(filter)
        .populate('tourist_id', 'name email contact_number')
        .populate('items.menu_item_id', 'name description category image_url')
        .populate('package_id', 'name description price category serves')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodBooking.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get provider food orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food orders',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Update food order status (Provider only)
 */
export const updateFoodOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, provider_response, estimated_preparation_time } = req.body;

    const order = await FoodBooking.findOne({
      _id: orderId,
      food_provider_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Food order not found'
      });
    }

    // Update order
    order.status = status;
    if (provider_response) order.provider_response = provider_response;
    if (estimated_preparation_time) order.estimated_preparation_time = estimated_preparation_time;

    // Set timestamps based on status
    const now = new Date();
    switch (status) {
      case 'confirmed':
        order.confirmed_at = now;
        break;
      case 'preparing':
        if (!order.confirmed_at) order.confirmed_at = now;
        break;
      case 'ready':
        order.prepared_at = now;
        break;
      case 'delivered':
        order.delivered_at = now;
        break;
      case 'cancelled':
        order.cancelled_at = now;
        if (req.body.cancellation_reason) {
          order.cancellation_reason = req.body.cancellation_reason;
        }
        break;
    }

    await order.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendNotificationEmail({
        to: order.tourist_id.email,
        subject: `Food Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        template: 'food_order_status_update',
        data: {
          tourist_name: order.tourist_id.name,
          provider_name: provider.name,
          order_id: order.booking_id,
          status: status,
          provider_response: provider_response || ''
        }
      });
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: { order }
    });

  } catch (error) {
    console.error('Update food order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Cancel food order
 */
export const cancelFoodOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { cancellation_reason } = req.body;

    const order = await FoodBooking.findById(orderId)
      .populate('tourist_id', 'name email')
      .populate('food_provider_id', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Food order not found'
      });
    }

    // Check if user can cancel this order
    const isTourist = order.tourist_id._id.toString() === req.user.userId;
    const isProvider = order.food_provider_id._id.toString() === req.user.userId;

    if (!isTourist && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this order'
      });
    }

    // Check if order can be cancelled
    if (!order.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This order cannot be cancelled (already preparing or delivered)'
      });
    }

    // Update order
    order.status = 'cancelled';
    order.cancelled_at = new Date();
    order.cancellation_reason = cancellation_reason || 'Cancelled by user';

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Food order cancelled successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Cancel food order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling food order',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

/**
 * Get food order details
 */
export const getFoodOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await FoodBooking.findById(orderId)
      .populate('tourist_id', 'name email contact_number')
      .populate('food_provider_id', 'name email contact_number roles')
      .populate('items.menu_item_id', 'name description category image_url price')
      .populate('package_id', 'name description price category serves image_url');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Food order not found'
      });
    }

    // Check if user has access to this order
    const isTourist = order.tourist_id._id.toString() === req.user.userId;
    const isProvider = order.food_provider_id._id.toString() === req.user.userId;

    if (!isTourist && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order'
      });
    }

    res.status(200).json({
      success: true,
      data: { order }
    });

  } catch (error) {
    console.error('Get food order details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Create a food package booking
 */
export const createPackageBooking = async (req, res) => {
  try {
    const {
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
      payment_method = 'cash'
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user._id);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create food package bookings'
      });
    }

    // Validate package
    const packageData = await MealPackage.findById(package_id)
      .populate('provider_id')
      .populate('food_items.item_id');

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: 'Food package not found'
      });
    }

    if (!packageData.is_available) {
      return res.status(400).json({
        success: false,
        message: 'Food package is not available'
      });
    }

    // Validate booking date
    const bookingDate = new Date(booking_date);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    if (bookingDate < tomorrow) {
      return res.status(400).json({
        success: false,
        message: 'Booking date must be at least 24 hours in advance'
      });
    }

    // Calculate pricing
    const subtotal = parseFloat(packageData.discounted_price || packageData.total_price);
    const delivery_fee = service_type === 'delivery' ? 5.00 : 0; // Example delivery fee
    const tax = subtotal * 0.08; // 8% tax
    const total_amount = subtotal + delivery_fee + tax;

    // Create booking
    const booking = new FoodBooking({
      tourist_id: req.user._id,
      provider_id: packageData.provider_id._id,
      package_id: package_id,
      items: packageData.food_items.map(item => ({
        menu_item_id: item.item_id._id,
        name: item.item_id.name,
        quantity: item.quantity,
        price: item.item_id.price,
        special_instructions: ''
      })),
      booking_date: bookingDate,
      delivery_time,
      service_type,
      delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      dietary_restrictions: dietary_restrictions || [],
      allergies: allergies || [],
      special_requests: special_requests || '',
      subtotal,
      delivery_fee,
      tax,
      total_amount,
      payment_method,
      status: 'pending'
    });

    await booking.save();

    // Create notification for food provider
    try {
      await createNotification(
        packageData.provider_id._id || packageData.provider_id,
        'booking_request',
        'New Food Package Booking',
        `You have a new booking from ${contact_name} for ${packageData.package_name || packageData.display_name} on ${bookingDate.toLocaleDateString()}.`,
        booking._id,
        {
          tourist_name: contact_name,
          package_name: packageData.package_name || packageData.display_name,
          booking_date: bookingDate,
          total_amount
        }
      );
      console.log('✅ Notification sent to food provider');
    } catch (notifError) {
      console.error('❌ Error creating notification:', notifError);
    }

    // Send notification email to provider
    try {
      await sendNotificationEmail({
        to: packageData.provider_id.email,
        subject: 'New Food Package Booking',
        template: 'food_booking_notification',
        data: {
          provider_name: packageData.provider_id.name,
          package_name: packageData.package_name,
          customer_name: contact_name,
          booking_date: bookingDate.toDateString(),
          delivery_time,
          total_amount,
          order_number: booking.order_number
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Populate the response
    const populatedBooking = await FoodBooking.findById(booking._id)
      .populate('provider_id', 'name email contact_number')
      .populate('package_id', 'package_name display_name image_url')
      .populate('items.menu_item_id', 'name price image_url');

    res.status(201).json({
      success: true,
      message: 'Food package booking created successfully',
      data: {
        booking: populatedBooking,
        order_number: booking.order_number
      }
    });

  } catch (error) {
    console.error('Error creating package booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create package booking',
      error: error.message
    });
  }
};

export default {
  createFoodOrder,
  createPackageBooking,
  getTouristFoodOrders,
  getProviderFoodOrders,
  updateFoodOrderStatus,
  cancelFoodOrder,
  getFoodOrderDetails
};