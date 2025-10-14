import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createTourBooking,
  getTouristBookings,
  getGuideBookings,
  getBookingDetails,
  updateBookingStatus,
  cancelBooking
} from '../../controller/TourGuide/tourBookingController.js';
import {
  startTrip,
  completeTrip,
  addTourBookingReview
} from '../../controller/TourGuide/tourGuideBookingController.js';

const router = express.Router();

// Bookings
router.get('/bookings/guide', verifyToken, getGuideBookings);
router.get('/bookings/tourist', verifyToken, getTouristBookings);
router.get('/bookings/:bookingId', verifyToken, getBookingDetails);
router.post('/', verifyToken, createTourBooking); // Corrected from createTourGuideBooking
router.put('/bookings/:bookingId/status', verifyToken, updateBookingStatus);
router.put('/bookings/:bookingId/start', verifyToken, startTrip);
router.put('/bookings/:bookingId/complete', verifyToken, completeTrip);
router.put('/bookings/:bookingId/cancel', verifyToken, cancelBooking);
router.post('/bookings/:bookingId/review', verifyToken, addTourBookingReview);

export default router;