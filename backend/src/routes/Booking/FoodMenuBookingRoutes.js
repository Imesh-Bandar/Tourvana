import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createFoodMenuBooking,
  getTouristFoodMenuBookings,
  getProviderFoodMenuBookings,
  getFoodMenuBookingDetails,
  acceptFoodMenuBooking,
  confirmFoodMenuBooking,
  rejectFoodMenuBooking,
  updateFoodMenuBookingStatus,
  cancelFoodMenuBooking
} from '../../controller/booking/FoodMenuBookingController.js';

const router = express.Router();

/**
 * @route POST /api/v1/food-menu-bookings
 * @desc Create a new food menu booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createFoodMenuBooking);

/**
 * @route GET /api/v1/food-menu-bookings/tourist
 * @desc Get all food menu bookings for tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristFoodMenuBookings);

/**
 * @route GET /api/v1/food-menu-bookings/provider
 * @desc Get all food menu bookings for provider
 * @access Private (Food Provider)
 */
router.get('/provider', verifyToken, getProviderFoodMenuBookings);

/**
 * @route GET /api/v1/food-menu-bookings/:bookingId
 * @desc Get booking details by ID
 * @access Private (Tourist or Provider)
 */
router.get('/:bookingId', verifyToken, getFoodMenuBookingDetails);

/**
 * @route PUT /api/v1/food-menu-bookings/:bookingId/accept
 * @desc Provider accepts a booking
 * @access Private (Food Provider)
 */
router.put('/:bookingId/accept', verifyToken, acceptFoodMenuBooking);

/**
 * @route PUT /api/v1/food-menu-bookings/:bookingId/confirm
 * @desc Provider confirms a booking
 * @access Private (Food Provider)
 */
router.put('/:bookingId/confirm', verifyToken, confirmFoodMenuBooking);

/**
 * @route PUT /api/v1/food-menu-bookings/:bookingId/reject
 * @desc Provider rejects a booking
 * @access Private (Food Provider)
 */
router.put('/:bookingId/reject', verifyToken, rejectFoodMenuBooking);

/**
 * @route PUT /api/v1/food-menu-bookings/:bookingId/status
 * @desc Update booking status (preparing, ready, delivered, completed)
 * @access Private (Food Provider)
 */
router.put('/:bookingId/status', verifyToken, updateFoodMenuBookingStatus);

/**
 * @route PUT /api/v1/food-menu-bookings/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist or Provider)
 */
router.put('/:bookingId/cancel', verifyToken, cancelFoodMenuBooking);

export default router;
