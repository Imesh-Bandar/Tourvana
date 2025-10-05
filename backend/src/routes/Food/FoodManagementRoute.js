/**
 * Food Management Routes
 * Handles food provider operations on menus
 */

import express from "express";
import { verifyToken } from "../../middleware/auth.js";
import {
  getAllMenuItems,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getFoodItemById,
  searchByCategory,
  toggleAvailability,
  getAllFoodItemsForTourists,
} from "../../controller/Food/foodMenu.controller.js";

const router = express.Router();

// Protected routes (require authentication)
router.get("/my-items", verifyToken, getAllMenuItems);

// Important: Route order matters - specific routes should come before dynamic parameter routes
// Place the /all route before the /:id route to avoid conflicts
router.get("/all", getAllMenuItems);
router.get("/category/search", verifyToken, searchByCategory);

// Routes with path parameters should come after specific routes
router.post("/create", verifyToken, createFoodItem);
router.put("/update/:id", verifyToken, updateFoodItem);
router.delete("/delete/:id", verifyToken, deleteFoodItem);
router.patch("/:id/toggle-availability", verifyToken, toggleAvailability);
router.get("/:id", verifyToken, getFoodItemById);

export default router;
