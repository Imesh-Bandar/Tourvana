import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createFoodPackageBooking,
  getTouristFoodPackageBookings,
  getProviderFoodPackageBookings,
  getFoodPackageBookingDetails,
  acceptFoodPackageBooking,
  confirmFoodPackageBooking,
  rejectFoodPackageBooking,
  updateFoodPackageBookingStatus,
  cancelFoodPackageBooking
} from '../../controller/booking/FoodPackageBookingController.js';

const router = express.Router();

/**
 * @route POST /api/v1/food-package-bookings
 * @desc Create a new food package booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createFoodPackageBooking);

/**
 * @route GET /api/v1/food-package-bookings/tourist
 * @desc Get all food package bookings for tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristFoodPackageBookings);

/**
 * @route GET /api/v1/food-package-bookings/provider
 * @desc Get all food package bookings for provider
 * @access Private (Food Provider)
 */
router.get('/provider', verifyToken, getProviderFoodPackageBookings);

/**
 * @route GET /api/v1/food-package-bookings/:bookingId
 * @desc Get booking details by ID
 * @access Private (Tourist or Provider)
 */
router.get('/:bookingId', verifyToken, getFoodPackageBookingDetails);

/**
 * @route PUT /api/v1/food-package-bookings/:bookingId/accept
 * @desc Provider accepts a booking
 * @access Private (Food Provider)
 */
router.put('/:bookingId/accept', verifyToken, acceptFoodPackageBooking);

/**
 * @route PUT /api/v1/food-package-bookings/:bookingId/confirm
 * @desc Provider confirms a booking
 * @access Private (Food Provider)
 */
router.put('/:bookingId/confirm', verifyToken, confirmFoodPackageBooking);

/**
 * @route PUT /api/v1/food-package-bookings/:bookingId/reject
 * @desc Provider rejects a booking
 * @access Private (Food Provider)
 */
router.put('/:bookingId/reject', verifyToken, rejectFoodPackageBooking);

/**
 * @route PUT /api/v1/food-package-bookings/:bookingId/status
 * @desc Update booking status (preparing, ready, delivered, completed)
 * @access Private (Food Provider)
 */
router.put('/:bookingId/status', verifyToken, updateFoodPackageBookingStatus);

/**
 * @route PUT /api/v1/food-package-bookings/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist or Provider)
 */
router.put('/:bookingId/cancel', verifyToken, cancelFoodPackageBooking);

export default router;
