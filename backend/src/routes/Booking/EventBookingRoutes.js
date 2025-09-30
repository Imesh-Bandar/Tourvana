import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createEventBooking,
  getTouristEventBookings,
  getManagerEventBookings,
  confirmEventBooking,
  cancelEventBooking,
  getEventBookingDetails,
  checkInToEvent
} from '../../controller/booking/EventBookingController.js';

const router = express.Router();

// Create event booking (Tourist only)
router.post('/create', verifyToken, createEventBooking);

// Get tourist's event bookings
router.get('/tourist', verifyToken, getTouristEventBookings);

// Get manager's event bookings
router.get('/manager', verifyToken, getManagerEventBookings);

// Get event booking details
router.get('/:bookingId', verifyToken, getEventBookingDetails);

// Confirm event booking (Manager only)
router.put('/:bookingId/confirm', verifyToken, confirmEventBooking);

// Cancel event booking
router.put('/:bookingId/cancel', verifyToken, cancelEventBooking);

// Check-in to event
router.put('/:bookingId/checkin', verifyToken, checkInToEvent);

export default router;