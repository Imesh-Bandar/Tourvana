import express from 'express';
import {
  getAllPublicFoodItems,
  getFoodItemById,
  getFoodItemsByProvider,
  getFeaturedFoodItems,
  getFoodCategories,
  getCuisineTypes,
  searchFoodItems
} from '../../controller/Food/PublicFoodController.js';

const router = express.Router();

/**
 * Public Food Routes (No authentication required)
 * For tourists to browse food items
 */

// GET /api/v1/public/food - Get all food items with filters
router.get('/', getAllPublicFoodItems);

// GET /api/v1/public/food/search - Advanced search for food items
router.get('/search', searchFoodItems);

// GET /api/v1/public/food/featured - Get featured food items
router.get('/featured', getFeaturedFoodItems);

// GET /api/v1/public/food/categories - Get all food categories
router.get('/categories', getFoodCategories);

// GET /api/v1/public/food/cuisine-types - Get all cuisine types
router.get('/cuisine-types', getCuisineTypes);

// GET /api/v1/public/food/provider/:providerId - Get food items by provider
router.get('/provider/:providerId', getFoodItemsByProvider);

// GET /api/v1/public/food/:id - Get food item by ID
router.get('/:id', getFoodItemById);

export default router;