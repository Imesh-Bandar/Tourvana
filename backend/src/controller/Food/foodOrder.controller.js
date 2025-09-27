import mongoose from "mongoose";
import FoodOrder from "../../models/Food/FoodOrder.Model.js";
import FoodMenu from "../../models/Food/FoodMenu.Model.js"; // for populating items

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
 * Get all orders for the logged-in provider
 */
export const getAllOrders = async (req, res) => {
  try {
    const providerId = req.user._id;

    const orders = await FoodOrder.find({ provider_id: providerId })
      .populate("tourist_id", "name email")
      .populate({
        path: "items.item_id",
        model: FoodMenu,
        select: "name price"
      })
      .sort({ created_at: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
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
 * Update order status (Provider only)
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const providerId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID format"
      });
    }

    const updatedOrder = await FoodOrder.findOneAndUpdate(
      { _id: req.params.id, provider_id: providerId },
      { status: req.body.status },
      { new: true, runValidators: true }
    ).populate({
      path: "items.item_id",
      model: FoodMenu,
      select: "name price"
    });

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found or unauthorized"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: updatedOrder
    });
  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(400).json({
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

