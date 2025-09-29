/**
 * Food Management Routes
 * Handles food provider operations on menus
 */

import express from "express";

import {
  getAllFoodItems,
  getFoodItemById,
  getFoodItemsByCategory,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getFoodCategoryCount,
} from "../../controller/Food/foodMenu.controller.js";

import {
  verifyToken,
  isFoodProviderApproved,
} from "../../middleware/Auth/Verfiytoken.js";
 

const router = express.Router();

// Get all food items for the logged-in provider
//router.get("/all", verifyToken, isFoodProviderApproved, getAllFoodItems);
router.get("/all", verifyToken, isFoodProviderApproved, getAllFoodItems);

// Get a single food item by ID
router.get("/:id", verifyToken, isFoodProviderApproved, getFoodItemById);

// Get food items by Category
router.get("/category/search", verifyToken, isFoodProviderApproved, getFoodItemsByCategory);

// Create a new food item
router.post("/create", createFoodItem);

// Update a food item by ID
router.put("/update/:id", verifyToken, isFoodProviderApproved, updateFoodItem);

// Delete a food item by ID
router.delete("/delete/:id", verifyToken, isFoodProviderApproved, deleteFoodItem);

// Get category-wise food item count (plus total)
router.get("/stats/categories", verifyToken, isFoodProviderApproved, getFoodCategoryCount);


export default router;
