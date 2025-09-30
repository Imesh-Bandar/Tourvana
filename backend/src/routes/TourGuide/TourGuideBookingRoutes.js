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
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route POST /api/v1/tours/bookings
 * @desc Create a new tour guide booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createTourGuideBooking);

/**
 * @route GET /api/v1/tours/bookings/tourist
 * @desc Get all tour bookings for authenticated tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristTourBookings);

/**
 * @route GET /api/v1/tours/bookings/guide
 * @desc Get all tour bookings for authenticated tour guide
 * @access Private (Tour Guide)
 */
router.get('/guide', verifyToken, getGuideTourBookings);

/**
 * @route GET /api/v1/tours/bookings/:bookingId
 * @desc Get tour booking details by ID
 * @access Private (Tourist or Guide)
 */
router.get('/:bookingId', verifyToken, getTourBookingDetails);

/**
 * @route PUT /api/v1/tours/bookings/:bookingId/status
 * @desc Update tour booking status
 * @access Private (Tour Guide)
 */
router.put('/:bookingId/status', verifyToken, updateTourBookingStatus);

/**
 * @route POST /api/v1/tours/bookings/:bookingId/start
 * @desc Start trip
 * @access Private (Tour Guide)
 */
router.post('/:bookingId/start', verifyToken, startTrip);

/**
 * @route POST /api/v1/tours/bookings/:bookingId/complete
 * @desc Complete trip
 * @access Private (Tour Guide)
 */
router.post('/:bookingId/complete', verifyToken, completeTrip);

/**
 * @route PUT /api/v1/tours/bookings/:bookingId/cancel
 * @desc Cancel tour booking
 * @access Private (Tourist or Guide)
 */
router.put('/:bookingId/cancel', verifyToken, cancelTourBooking);

/**
 * @route POST /api/v1/tours/bookings/:bookingId/review
 * @desc Add review to tour booking
 * @access Private (Tourist)
 */
router.post('/:bookingId/review', verifyToken, addTourBookingReview);

export default router;