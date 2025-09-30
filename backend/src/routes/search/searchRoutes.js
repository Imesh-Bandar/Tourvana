/**
 * Search routes for providers
 * Handles search, filtering, and provider discovery
 */

import express from 'express';
import {
    searchProviders,
    getProviderDetails,
    getProvidersByCategory,
    getSearchSuggestions,
    getProviderItems
} from '../../controller/search/searchController.js';
import {
    getAllServices,
    getProviderProfile
} from '../../controller/search/servicesController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// Optional auth middleware - some routes work without auth but provide better results with it
const optionalAuth = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies?.token;
    if (token) {
        // Try to verify token but don't fail if invalid
        try {
            verifyToken(req, res, next);
        } catch (error) {
            // Continue without auth
            next();
        }
    } else {
        next();
    }
};

/**
 * @route GET /api/v1/search/providers
 * @desc Search all providers with filters and pagination
 * @access Public
 * @query {string} provider_type - Type of provider (all, food_provider, tour_guide, event_manager, hotel_manager)
 * @query {string} location - Location to search in
 * @query {string} date - Date for availability (future feature)
 * @query {string} search_query - Text search query
 * @query {number} min_rating - Minimum rating filter
 * @query {number} max_rating - Maximum rating filter
 * @query {string} price_range - Price range (low, medium, high)
 * @query {number} page - Page number for pagination
 * @query {number} limit - Number of results per page
 * @query {string} sort_by - Sort by field (created_at, rating, price, name)
 * @query {string} sort_order - Sort order (asc, desc)
 */
router.get('/providers', optionalAuth, searchProviders);

/**
 * @route GET /api/v1/search/providers/:providerId
 * @desc Get detailed provider information
 * @access Public
 */
router.get('/providers/:providerId', optionalAuth, getProviderDetails);

/**
 * @route GET /api/v1/search/category/:category
 * @desc Get providers by category
 * @access Public
 * @param {string} category - Provider category (food_provider, tour_guide, event_manager, hotel_manager)
 * @query {boolean} featured - Get featured providers
 * @query {number} limit - Number of results to return
 */
router.get('/category/:category', optionalAuth, getProvidersByCategory);

/**
 * @route GET /api/v1/search/providers/:providerId/items
 * @desc Get provider's items (food items, rooms, events, tours)
 * @access Public
 * @param {string} providerId - Provider ID
 * @query {number} page - Page number for pagination
 * @query {number} limit - Number of results per page
 * @query {string} category - Filter by item category
 */
router.get('/providers/:providerId/items', optionalAuth, getProviderItems);

/**
 * @route GET /api/v1/search/suggestions
 * @desc Get search suggestions for autocomplete
 * @access Public
 * @query {string} query - Search query for suggestions
 * @query {string} type - Type of suggestions (all, provider, location)
 */
router.get('/suggestions', getSearchSuggestions);

/**
 * @route GET /api/v1/search/services
 * @desc Get all services (food items, events, rooms, tours) with provider details
 * @access Public
 * @query {string} service_type - Type of service (food, event, hotel, tour, all)
 * @query {string} search_query - Text search query
 * @query {string} location - Location filter
 * @query {number} page - Page number for pagination
 * @query {number} limit - Number of results per page
 */
router.get('/services', optionalAuth, getAllServices);

/**
 * @route GET /api/v1/search/profile/:providerId
 * @desc Get provider profile with all their services
 * @access Public
 * @param {string} providerId - Provider ID
 */
router.get('/profile/:providerId', optionalAuth, getProviderProfile);

export default router;