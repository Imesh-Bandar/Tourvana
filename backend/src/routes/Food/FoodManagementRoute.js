/**
 * Food Management Routes
 * Handles food provider operations on menus
 */

import express from "express";

import {
  getAllFoodItems,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getFoodItemById,
  searchByCategory,
  toggleAvailability,
  getAllFoodItemsForTourists,
} from "../../controller/Food/foodMenu.controller.js";

import { verifyToken, isFoodProvider } from "../../middleware/auth.js";

const router = express.Router();

// Public routes (no authentication required)
router.get("/all", getAllFoodItemsForTourists); // Public access for browsing

// Protected routes (require authentication)
router.get("/my-items", verifyToken, isFoodProvider, getAllFoodItems);
router.post("/create", verifyToken, isFoodProvider, createFoodItem);
router.put("/update/:id", verifyToken, isFoodProvider, updateFoodItem);
router.delete("/delete/:id", verifyToken, isFoodProvider, deleteFoodItem);
router.get("/:id", verifyToken, isFoodProvider, getFoodItemById);
router.get("/category/search", verifyToken, isFoodProvider, searchByCategory);
router.patch("/:id/toggle-availability", verifyToken, isFoodProvider, toggleAvailability);

export default router;
 