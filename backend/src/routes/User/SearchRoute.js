import express from 'express';
import {
    searchFoodProviders,
    searchEvents,
    searchHotels,
    searchTourGuides,
    getSearchFilters
} from '../../controller/user/searchController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route GET /api/v1/search/food
 * @desc Search and filter food providers
 * @access Private (Tourist)
 */
router.get('/food', verifyToken, searchFoodProviders);

/**
 * @route GET /api/v1/search/events
 * @desc Search and filter events
 * @access Private (Tourist)
 */
router.get('/events', verifyToken, searchEvents);

/**
 * @route GET /api/v1/search/hotels
 * @desc Search and filter hotels
 * @access Private (Tourist)
 */
router.get('/hotels', verifyToken, searchHotels);

/**
 * @route GET /api/v1/search/tour-guides
 * @desc Search and filter tour guides
 * @access Private (Tourist)
 */
router.get('/tour-guides', verifyToken, searchTourGuides);

/**
 * @route GET /api/v1/search/filters/:type
 * @desc Get available filters for search
 * @access Private (Tourist)
 */
router.get('/filters/:type', verifyToken, getSearchFilters);

export default router;