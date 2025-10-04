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
router.post("/create", verifyToken, createFoodItem);
router.put("/update/:id", verifyToken, updateFoodItem);
router.delete("/delete/:id", verifyToken, deleteFoodItem);
router.get("/:id", verifyToken, getFoodItemById);
router.get("/category/search", verifyToken, searchByCategory);
router.patch("/:id/toggle-availability", verifyToken, toggleAvailability);

// Public routes
router.get("/all", getAllFoodItemsForTourists);
router.get("/:itemid", verifyToken, getFoodItemById);

export default router;
