import mongoose from "mongoose";
import FoodOrder from "../../models/Food/FoodOrder.Model.js";
import FoodMenu from "../../models/Food/FoodMenu.Model.js"; // for populating items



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
      });

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found or unauthorized"
      });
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


// /**
//  * Get income report for the logged-in provider
//  */
// export const getIncomeReport = async (req, res) => {
//   try {
//     const provider_id = req.user._id;

//     // Aggregate income from completed & delivered orders
//     const income = await FoodOrder.aggregate([
//       {
//         $match: {
//           provider_id: new mongoose.Types.ObjectId(provider_id),
//           status: "delivered",
//           payment_status: "completed"
//         }
//       },
//       {
//         $group: {
//           _id: "$provider_id",
//           totalIncome: { $sum: "$total_amount" },
//           orderCount: { $sum: 1 }
//         }
//       }
//     ]);

//     if (!income.length) {
//       return res.status(200).json({
//         success: true,
//         message: "No completed income records found",
//         data: { totalIncome: 0, orderCount: 0 }
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: {
//         totalIncome: parseFloat(income[0].totalIncome.toString()),
//         orderCount: income[0].orderCount
//       }
//     });
//   } catch (error) {
//     console.error("Error generating income report:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to generate income report",
//       error: error.message
//     });
//   }
// };

