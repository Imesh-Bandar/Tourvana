import express from 'express';
import {
  createEventBooking,
  getTouristEventBookings,
  getManagerEventBookings,
  getEventBookingDetails,
  updateEventBookingStatus,
  checkInToEvent,
  cancelEventBooking,
  addEventBookingReview
} from '../../controller/EventManager/eventBookingController.js';
import { verifyToken, isTourist, isEventManager } from '../../middleware/auth.js';

const router = express.Router();

// Create event booking (tourists only)
router.post('/', verifyToken, isTourist, createEventBooking);

// Get tourist event bookings (tourists only)
router.get('/tourist', verifyToken, isTourist, getTouristEventBookings);

// Get manager event bookings (event managers only)
router.get('/manager', verifyToken, isEventManager, getManagerEventBookings);

// Get booking details (tourist or manager who owns the booking)
router.get('/:bookingId', verifyToken, getEventBookingDetails);

// Update booking status (event managers only)
router.put('/:bookingId/status', verifyToken, isEventManager, updateEventBookingStatus);

// Check-in to event (event managers only)
router.post('/:bookingId/checkin', verifyToken, isEventManager, checkInToEvent);

// Cancel booking (tourist or manager who owns the booking)
router.put('/:bookingId/cancel', verifyToken, cancelEventBooking);

// Add review (tourists only)
router.post('/:bookingId/review', verifyToken, isTourist, addEventBookingReview);

export default router;