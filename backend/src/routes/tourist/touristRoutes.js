import express from 'express';
import {
  searchProviders,
  getProviderDetails
} from '../../controller/tourist/searchController.js';
import {
  createFoodOrder,
  createEventBooking,
  createHotelBooking,
  createTourGuideBooking,
  getUserBookings,
  cancelBooking
} from '../../controller/tourist/bookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// ======== Search Routes ========

/**
 * @route GET /api/v1/tourist/search
 * @desc Search providers by type, location, and date
 * @access Private (Tourist only)
 * @query {string} type - Provider type (food_provider, event_manager, hotel_manager, tour_guide, all)
 * @query {string} location - Location to search
 * @query {string} date - Date for single day search (YYYY-MM-DD)
 * @query {string} startDate - Start date for date range search
 * @query {string} endDate - End date for date range search
 * @query {string} priceRange - Price range (e.g., "10-50")
 * @query {number} rating - Minimum rating
 * @query {string} cuisine - Cuisine type for food providers
 * @query {string} eventCategory - Event category for event managers
 * @query {string} hotelFacilities - Hotel facilities for hotel managers
 * @query {number} page - Page number (default: 1)
 * @query {number} limit - Results per page (default: 10)
 */
router.get('/search', verifyToken, searchProviders);

/**
 * @route GET /api/v1/tourist/provider/:type/:providerId
 * @desc Get detailed information about a specific provider
 * @access Private (Tourist only)
 */
router.get('/provider/:type/:providerId', verifyToken, getProviderDetails);

// ======== Booking Routes ========

/**
 * @route POST /api/v1/tourist/book/food
 * @desc Create a food order
 * @access Private (Tourist only)
 */
router.post('/book/food', verifyToken, createFoodOrder);

/**
 * @route POST /api/v1/tourist/book/event
 * @desc Create an event booking
 * @access Private (Tourist only)
 */
router.post('/book/event', verifyToken, createEventBooking);

/**
 * @route POST /api/v1/tourist/book/hotel
 * @desc Create a hotel room booking
 * @access Private (Tourist only)
 */
router.post('/book/hotel', verifyToken, createHotelBooking);

/**
 * @route POST /api/v1/tourist/book/tour
 * @desc Create a tour guide booking
 * @access Private (Tourist only)
 */
router.post('/book/tour', verifyToken, createTourGuideBooking);

// ======== Booking Management Routes ========

/**
 * @route GET /api/v1/tourist/bookings
 * @desc Get user's bookings
 * @access Private (Tourist only)
 * @query {string} type - Booking type (food, event, hotel, tour)
 * @query {string} status - Booking status filter
 * @query {number} page - Page number
 * @query {number} limit - Results per page
 */
router.get('/bookings', verifyToken, getUserBookings);

/**
 * @route PUT /api/v1/tourist/bookings/:type/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist only)
 */
router.put('/bookings/:type/:bookingId/cancel', verifyToken, cancelBooking);

export default router;