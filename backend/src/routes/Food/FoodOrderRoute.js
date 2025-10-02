/**
 * Food Order Routes
 * Handles order operations for food providers
 */

import express from "express";
import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getProviderOrders
} from "../../controller/Food/foodOrder.controller.js";

import {
  verifyToken,
  isFoodProviderApproved
} from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Provider routes
router.get("/provider", verifyToken, getProviderOrders);
router.get("/all", verifyToken, isFoodProviderApproved, getAllOrders);
router.get("/:orderId", verifyToken, getOrderById);
router.put("/:orderId/status", verifyToken, updateOrderStatus);
router.delete("/:orderId", verifyToken, deleteOrder);

export default router;

 