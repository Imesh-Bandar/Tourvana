import express from 'express';
import {
  createFoodBooking,
  getTouristFoodBookings,
  getProviderFoodBookings,
  getFoodBookingDetails,
  updateFoodBookingStatus,
  cancelFoodBooking,
  addFoodBookingReview,
  createMenuBooking // Add this import
} from '../../controller/Food/foodBookingController.js';
import { verifyToken } from '../../middleware/auth.js';
import { isTourist, isFoodProvider } from '../../middleware/auth.js';

const router = express.Router();

// Create food booking (tourists only)
router.post('/', verifyToken, isTourist, createFoodBooking);

// Create menu item booking (tourists only)
router.post('/menu', verifyToken, isTourist, createMenuBooking);

// Get tourist food bookings (tourists only)
router.get('/tourist', verifyToken, isTourist, getTouristFoodBookings);

// Get provider food bookings (food providers only)
router.get('/provider', verifyToken, isFoodProvider, getProviderFoodBookings);

// Get booking details (tourist or provider who owns the booking)
router.get('/:bookingId', verifyToken, getFoodBookingDetails);

// Update booking status (food providers only)
router.put('/:bookingId/status', verifyToken, isFoodProvider, updateFoodBookingStatus);

// Cancel booking (tourist or provider who owns the booking)
router.put('/:bookingId/cancel', verifyToken, cancelFoodBooking);

// Add review (tourists only)
router.post('/:bookingId/review', verifyToken, isTourist, addFoodBookingReview);

export default router;