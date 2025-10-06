import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createBookingByType,
  migrateExistingBookings
} from '../../controller/booking/BookingRouterController.js';

const router = express.Router();

/**
 * @route POST /api/v1/booking-router/create
 * @desc Create booking in appropriate collection based on type
 * @access Private (Tourist)
 * @body {string} provider_id - Provider ID
 * @body {string} provider_type - tour_guide, food_provider, event_manager
 * @body {string} [booking_type] - Specific booking type (overrides provider_type)
 * @body {object} ...bookingData - Booking specific data
 */
router.post('/create', verifyToken, createBookingByType);

/**
 * @route POST /api/v1/booking-router/migrate
 * @desc Migrate existing ProviderBookings to specific collections
 * @access Private (Admin)
 */
router.post('/migrate', verifyToken, migrateExistingBookings);

export default router;