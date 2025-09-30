import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createHotelBooking,
  getTouristHotelBookings,
  getManagerHotelBookings,
  confirmHotelBooking,
  checkInToHotel,
  checkOutFromHotel,
  cancelHotelBooking,
  getHotelBookingDetails
} from '../../controller/booking/HotelBookingController.js';

const router = express.Router();

// Create hotel booking (Tourist only)
router.post('/create', verifyToken, createHotelBooking);

// Get tourist's hotel bookings
router.get('/tourist', verifyToken, getTouristHotelBookings);

// Get manager's hotel bookings
router.get('/manager', verifyToken, getManagerHotelBookings);

// Get hotel booking details
router.get('/:bookingId', verifyToken, getHotelBookingDetails);

// Confirm hotel booking (Manager only)
router.put('/:bookingId/confirm', verifyToken, confirmHotelBooking);

// Check-in to hotel (Manager only)
router.put('/:bookingId/checkin', verifyToken, checkInToHotel);

// Check-out from hotel (Manager only)
router.put('/:bookingId/checkout', verifyToken, checkOutFromHotel);

// Cancel hotel booking
router.put('/:bookingId/cancel', verifyToken, cancelHotelBooking);

export default router;