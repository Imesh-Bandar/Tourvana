/**
 * Food Order Routes
 * Handles order operations for food providers
 */

import express from "express";
import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
} from "../../controller/Food/foodOrder.controller.js";

import {
  verifyToken,
  isFoodProviderApproved
} from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();


// Get all orders for the logged-in food provider
router.get("/orders", verifyToken, isFoodProviderApproved, getAllOrders);

// Get single order by Id for the logged-in food provider
router.get("/:id", verifyToken, isFoodProviderApproved, getOrderById); 

// Update order status (confirmed, preparing, delivering, delivered, cancelled)
router.put("/update/:id", verifyToken, isFoodProviderApproved, updateOrderStatus);

// Delete/cancel an order (provider-side only if needed)
router.delete("/delete/:id", verifyToken, isFoodProviderApproved, deleteOrder);

export default router;
