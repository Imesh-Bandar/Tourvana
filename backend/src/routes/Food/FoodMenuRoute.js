// import express from 'express';
// import {
//     getAllFoodItems,
//     getAllMenuItemsForTourists,
//     getMenuItem,
//     createMenuItem,
//     updateMenuItem,
//     deleteMenuItem
// } from '../../controller/Food/foodMenu.controller.js';
// import { verifyToken, isFoodProvider } from '../../middleware/auth.js';
// import { uploadMenuImage } from '../../middleware/upload.js';

// const router = express.Router();

// // Public routes (no authentication required)
// router.get('/public', getAllMenuItemsForTourists);
// router.get('/public/:id', getMenuItem);

// // Protected routes (food provider only)
// router.use(verifyToken, isFoodProvider);

// // Get all menu items for authenticated food provider
// router.get('/my-items', getAllMenuItems);

// // Get single menu item
// router.get('/:id', getMenuItem);

// // Create new menu item
// router.post('/', createMenuItem);

// // Update menu item
// router.put('/:id', updateMenuItem);

// // Delete menu item
// router.delete('/:id', deleteMenuItem);

// export default router;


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