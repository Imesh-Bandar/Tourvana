import express from 'express';
import {
  createFoodBooking,
  getTouristFoodBookings,
  getProviderFoodBookings,
  getFoodBookingDetails,
  updateFoodBookingStatus,
  cancelFoodBooking,
  addFoodBookingReview
} from '../../controller/Food/foodBookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route POST /api/v1/food/bookings
 * @desc Create a new food booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createFoodBooking);

/**
 * @route GET /api/v1/food/bookings/tourist
 * @desc Get all food bookings for authenticated tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristFoodBookings);

/**
 * @route GET /api/v1/food/bookings/provider
 * @desc Get all food bookings for authenticated provider
 * @access Private (Food Provider)
 */
router.get('/provider', verifyToken, getProviderFoodBookings);

/**
 * @route GET /api/v1/food/bookings/:bookingId
 * @desc Get food booking details by ID
 * @access Private (Tourist or Provider)
 */
router.get('/:bookingId', verifyToken, getFoodBookingDetails);

/**
 * @route PUT /api/v1/food/bookings/:bookingId/status
 * @desc Update food booking status
 * @access Private (Food Provider)
 */
router.put('/:bookingId/status', verifyToken, updateFoodBookingStatus);

/**
 * @route PUT /api/v1/food/bookings/:bookingId/cancel
 * @desc Cancel food booking
 * @access Private (Tourist or Provider)
 */
router.put('/:bookingId/cancel', verifyToken, cancelFoodBooking);

/**
 * @route POST /api/v1/food/bookings/:bookingId/review
 * @desc Add review to food booking
 * @access Private (Tourist)
 */
router.post('/:bookingId/review', verifyToken, addFoodBookingReview);

export default router;