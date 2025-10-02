import express from 'express';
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
import { verifyToken, isTourist, isTourGuide } from '../../middleware/auth.js';

const router = express.Router();

// Create tour guide booking (tourists only)
router.post('/', verifyToken, isTourist, createTourGuideBooking);

// Get tourist tour bookings (tourists only)
router.get('/tourist', verifyToken, isTourist, getTouristTourBookings);

// Get guide tour bookings (tour guides only)
router.get('/guide', verifyToken, isTourGuide, getGuideTourBookings);

// Get booking details (tourist or guide who owns the booking)
router.get('/:bookingId', verifyToken, getTourBookingDetails);

// Update booking status (tour guides only)
router.put('/:bookingId/status', verifyToken, isTourGuide, updateTourBookingStatus);

// Start trip (tour guides only)
router.post('/:bookingId/start', verifyToken, isTourGuide, startTrip);

// Complete trip (tour guides only)
router.post('/:bookingId/complete', verifyToken, isTourGuide, completeTrip);

// Cancel booking (tourist or guide who owns the booking)
router.put('/:bookingId/cancel', verifyToken, cancelTourBooking);

// Add review (tourists only)
router.post('/:bookingId/review', verifyToken, isTourist, addTourBookingReview);

export default router;