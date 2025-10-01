import express from 'express';
import {
  getAllFoodItemsForTourists,
  getFoodItemsByCategoryForTourists,
  getFoodItemsByProviderForTourists,
  getFoodItemByIdForTourists,
  searchFoodItemsForTourists
} from '../../controller/Food/foodMenu.controller.js';

const router = express.Router();

/**
 * Public Food Routes (No authentication required)
 * For tourists to browse food items
 */

// GET /api/v1/public/food/menu/all - Get all food items with filters
router.get('/menu/all', getAllFoodItemsForTourists);

// GET /api/v1/public/food/menu/category - Get food items by category
router.get('/menu/category', getFoodItemsByCategoryForTourists);

// GET /api/v1/public/food/menu/provider/:providerId - Get food items by provider
router.get('/menu/provider/:providerId', getFoodItemsByProviderForTourists);

// GET /api/v1/public/food/menu/item/:id - Get food item by ID
router.get('/menu/item/:id', getFoodItemByIdForTourists);

// GET /api/v1/public/food/menu/search - Advanced search for food items
router.get('/menu/search', searchFoodItemsForTourists);

export default router;