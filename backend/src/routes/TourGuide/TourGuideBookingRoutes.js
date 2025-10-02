import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createTourGuideBooking,
  getTouristTourBookings,
  getGuideTourBookings,
  getTourBookingDetails,
  updateTourBookingStatus,
  startTrip,
  completeTrip,
  cancelTourBooking,
  addTourBookingReview
} from '../../controller/TourGuide/tourGuideBookingController.js';

const router = express.Router();

// Bookings
router.get('/bookings/guide', verifyToken, getGuideTourBookings);
router.get('/bookings/tourist', verifyToken, getTouristTourBookings);
router.get('/bookings/:bookingId', verifyToken, getTourBookingDetails);
router.post('/bookings', verifyToken, createTourGuideBooking);
router.put('/bookings/:bookingId/status', verifyToken, updateTourBookingStatus);
router.put('/bookings/:bookingId/start', verifyToken, startTrip);
router.put('/bookings/:bookingId/complete', verifyToken, completeTrip);
router.put('/bookings/:bookingId/cancel', verifyToken, cancelTourBooking);
router.post('/bookings/:bookingId/review', verifyToken, addTourBookingReview);

export default router;