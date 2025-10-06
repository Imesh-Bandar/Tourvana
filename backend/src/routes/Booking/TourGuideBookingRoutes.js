import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createTourGuideBooking,
  getTouristTourGuideBookings,
  getProviderTourGuideBookings,
  getTourGuideBookingDetails,
  acceptTourGuideBooking,
  confirmTourGuideBooking,
  rejectTourGuideBooking,
  updateTourGuideBookingStatus,
  cancelTourGuideBooking
} from '../../controller/booking/TourGuideBookingController.js';

const router = express.Router();

/**
 * @route POST /api/v1/tour-guide-bookings
 * @desc Create a new tour guide booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createTourGuideBooking);

/**
 * @route GET /api/v1/tour-guide-bookings/tourist
 * @desc Get all tour guide bookings for tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristTourGuideBookings);

/**
 * @route GET /api/v1/tour-guide-bookings/provider
 * @desc Get all tour guide bookings for provider
 * @access Private (Tour Guide)
 */
router.get('/provider', verifyToken, getProviderTourGuideBookings);

/**
 * @route GET /api/v1/tour-guide-bookings/:bookingId
 * @desc Get booking details by ID
 * @access Private (Tourist or Provider)
 */
router.get('/:bookingId', verifyToken, getTourGuideBookingDetails);

/**
 * @route PUT /api/v1/tour-guide-bookings/:bookingId/accept
 * @desc Tour guide accepts a booking
 * @access Private (Tour Guide)
 */
router.put('/:bookingId/accept', verifyToken, acceptTourGuideBooking);

/**
 * @route PUT /api/v1/tour-guide-bookings/:bookingId/confirm
 * @desc Tour guide confirms a booking
 * @access Private (Tour Guide)
 */
router.put('/:bookingId/confirm', verifyToken, confirmTourGuideBooking);

/**
 * @route PUT /api/v1/tour-guide-bookings/:bookingId/reject
 * @desc Tour guide rejects a booking
 * @access Private (Tour Guide)
 */
router.put('/:bookingId/reject', verifyToken, rejectTourGuideBooking);

/**
 * @route PUT /api/v1/tour-guide-bookings/:bookingId/status
 * @desc Update booking status (in_progress, completed)
 * @access Private (Tour Guide)
 */
router.put('/:bookingId/status', verifyToken, updateTourGuideBookingStatus);

/**
 * @route PUT /api/v1/tour-guide-bookings/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist or Tour Guide)
 */
router.put('/:bookingId/cancel', verifyToken, cancelTourGuideBooking);

export default router;