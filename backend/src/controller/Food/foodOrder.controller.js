import mongoose from "mongoose";
import FoodOrder from "../../models/Food/FoodOrder.Model.js";
import FoodMenu from "../../models/Food/FoodMenu.Model.js"; // for populating items
import User from "../../models/Auth/User.Model.js";
import { sendEmail } from "../../mail/email.js";



/**
 * Get all orders for the logged-in provider
 */
export const getAllOrders = async (req, res) => {
  try {
    const providerId = req.user._id;

    // Fetch all orders and populate food item details
    const orders = await FoodOrder.find({ provider_id: providerId })
      .populate({
        path: "items.item_id",
        model: "food_items",
        select: "name price"
      })
      .sort({ created_at: -1 });

    // Format the response safely
    const formattedOrders = orders.map(order => ({
      order_id: order._id,
      tourist_id: order.tourist_id,
      provider_id: order.provider_id,
      order_date: order.order_date,
      total_amount: order.total_amount ? parseFloat(order.total_amount.toString()) : 0,
      status: order.status,
      delivery_address: order.delivery_address,
      special_instructions: order.special_instructions,
      payment_status: order.payment_status,
      created_at: order.created_at,
      items: order.items.map(it => ({
        food_item_id: it.item_id?._id,
        name: it.item_id?.name || it.name,
        quantity: it.quantity,
        unit_price: it.item_id?.price ? parseFloat(it.item_id.price.toString()) : 0,
        total_price: it.quantity * (it.item_id?.price ? parseFloat(it.item_id.price.toString()) : 0)
      }))
    }));

    return res.status(200).json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders
    });
  } catch (error) {
    console.error("Error fetching provider orders:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider orders",
      error: error.message
    });
  }
};


/**
 * Get details of a single order (Tourist view)
 */
export const getOrderById = async (req, res) => {
  try {
    const touristId = req.user._id;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format"
      });
    }

    const order = await FoodOrder.findOne({
      _id: req.params.id,
      tourist_id: touristId
    }).populate({
      path: "items.item_id",
      model: FoodMenu,
      select: "name price"
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or unauthorized"
      });
    }

    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching order",
      error: error.message
    });
  }
};



/**
 * Update an order status (Provider only)
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const providerId = req.user?._id;

    if (!providerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Provider ID missing"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format"
      });
    }

    // Update order status
    const updatedOrder = await FoodOrder.findOneAndUpdate(
      { _id: req.params.id, provider_id: providerId },
      { status: req.body.status },
      { new: true, runValidators: true }
    )
      .populate({
        path: "items.item_id",
        model: "food_items",
        select: "name price"
      })
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number');

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found or unauthorized"
      });
    }

    // Send email notification to customer about order status update
    if (updatedOrder.tourist_id && updatedOrder.tourist_id.email) {
      try {
        const statusMessages = {
          confirmed: 'Your food order has been confirmed and is being prepared.',
          preparing: 'Your food order is currently being prepared.',
          ready: 'Your food order is ready for pickup/delivery.',
          delivering: 'Your food order is on its way to you.',
          delivered: 'Your food order has been delivered. Enjoy your meal!',
          cancelled: 'Unfortunately, your food order has been cancelled.'
        };

        const statusSubjects = {
          confirmed: 'Order Confirmed',
          preparing: 'Order Being Prepared',
          ready: 'Order Ready',
          delivering: 'Order On The Way',
          delivered: 'Order Delivered',
          cancelled: 'Order Cancelled'
        };

        await sendEmail({
          to: updatedOrder.tourist_id.email,
          subject: `${statusSubjects[req.body.status] || 'Order Update'} - Order #${updatedOrder._id.toString().slice(-6)}`,
          template: 'order_status_update',
          data: {
            customer_name: updatedOrder.tourist_id.name,
            provider_name: updatedOrder.provider_id.name,
            order_id: updatedOrder._id.toString().slice(-6),
            status: req.body.status,
            status_message: statusMessages[req.body.status] || 'Your order status has been updated.',
            order_total: updatedOrder.total_amount ? parseFloat(updatedOrder.total_amount.toString()) : 0,
            items: updatedOrder.items.map(item => ({
              name: item.item_id?.name || item.name,
              quantity: item.quantity,
              price: item.item_id?.price ? parseFloat(item.item_id.price.toString()) : 0
            }))
          }
        });
      } catch (emailError) {
        console.error('Failed to send order status email:', emailError);
        // Don't fail the status update if email fails
      }
    }

    // Format updated order safely
    const formattedOrder = {
      order_id: updatedOrder._id,
      tourist_id: updatedOrder.tourist_id,
      provider_id: updatedOrder.provider_id,
      order_date: updatedOrder.order_date,
      total_amount: updatedOrder.total_amount
        ? parseFloat(updatedOrder.total_amount.toString())
        : 0,
      status: updatedOrder.status,
      delivery_address: updatedOrder.delivery_address,
      special_instructions: updatedOrder.special_instructions,
      payment_status: updatedOrder.payment_status,
      created_at: updatedOrder.created_at,
      items: updatedOrder.items.map(it => ({
        food_item_id: it.item_id?._id,
        name: it.item_id?.name || it.name,
        quantity: it.quantity,
        unit_price: it.item_id?.price
          ? parseFloat(it.item_id.price.toString())
          : 0,
        total_price:
          it.quantity *
          (it.item_id?.price ? parseFloat(it.item_id.price.toString()) : 0)
      }))
    };

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: formattedOrder
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
      error: error.message
    });
  }
};



/**
 * Delete/cancel an order (Provider side)
 */
export const deleteOrder = async (req, res) => {
  try {
    const providerId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format"
      });
    }

    const deletedOrder = await FoodOrder.findOneAndDelete({
      _id: req.params.id,
      provider_id: providerId
    });

    if (!deletedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found or unauthorized"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting order:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete order",
      error: error.message
    });
  }
};


export const getProviderOrders = async (req, res) => {
  try {
    const providerId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider ID format'
      });
    }

    const orders = await FoodOrder.find({ provider_id: providerId })
      .sort({ createdAt: -1 })
      .populate('tourist_id', 'name email contact_number');

    res.status(200).json({
      success: true,
      data: {
        bookings: orders || []
      }
    });
  } catch (error) {
    console.error('Error fetching provider orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
};

// Export all required methods


