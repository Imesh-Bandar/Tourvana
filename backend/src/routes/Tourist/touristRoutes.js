/**
 * Tourist routes for searching and booking services
 * Handles provider filtering and booking operations
 */

import express from 'express';
import {
  searchProviders,
  filterHotels,
  filterFoodProviders,
  filterEvents,
  filterTourGuides
} from '../../controller/tourist/tourist.controller.js';
import {
  bookHotelRoom,
  bookTourGuide,
  orderFood,
  bookEvent,
  getUserBookings
} from '../../controller/tourist/booking.controller.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// Search and filter providers (public)
router.get('/search/providers', searchProviders);
router.get('/filter/hotels', filterHotels);
router.get('/filter/food-providers', filterFoodProviders);
router.get('/filter/events', filterEvents);
router.get('/filter/tour-guides', filterTourGuides);

// Protected routes for authenticated tourists
router.use(verifyToken);

// Booking endpoints
router.post('/book/hotel', bookHotelRoom);
router.post('/book/tour', bookTourGuide);
router.post('/order/food', orderFood);
router.post('/book/event', bookEvent);
router.get('/bookings', getUserBookings);

export default router;