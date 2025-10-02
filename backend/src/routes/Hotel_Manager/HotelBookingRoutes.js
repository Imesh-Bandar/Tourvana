import express from 'express';
import {
  createHotelBooking,
  getTouristHotelBookings,
  getManagerHotelBookings,
  getHotelBookingDetails,
  updateHotelBookingStatus,
  checkIn,
  checkOut,
  cancelHotelBooking,
  addHotelBookingReview
} from '../../controller/Hotel_Manager/hotelBookingController.js';
import { verifyToken } from '../../middleware/auth.js';
import { isTourist, isHotelManager } from '../../middleware/auth.js';

const router = express.Router();

// Create hotel booking (tourists only)
router.post('/', verifyToken, isTourist, createHotelBooking);

// Get tourist hotel bookings (tourists only)
router.get('/tourist', verifyToken, isTourist, getTouristHotelBookings);

// Get manager hotel bookings (hotel managers only)
router.get('/manager', verifyToken, isHotelManager, getManagerHotelBookings);

// Get booking details (tourist or manager who owns the booking)
router.get('/:bookingId', verifyToken, getHotelBookingDetails);

// Update booking status (hotel managers only)
router.put('/:bookingId/status', verifyToken, isHotelManager, updateHotelBookingStatus);

// Check-in (hotel managers only)
router.post('/:bookingId/checkin', verifyToken, isHotelManager, checkIn);

// Check-out (hotel managers only)
router.post('/:bookingId/checkout', verifyToken, isHotelManager, checkOut);

// Cancel booking (tourist or manager who owns the booking)
router.put('/:bookingId/cancel', verifyToken, cancelHotelBooking);

// Add review (tourists only)
router.post('/:bookingId/review', verifyToken, isTourist, addHotelBookingReview);

export default router;