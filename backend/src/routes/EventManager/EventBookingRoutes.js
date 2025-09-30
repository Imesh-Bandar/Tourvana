import express from 'express';
import {
  createEventBooking,
  getTouristEventBookings,
  getManagerEventBookings,
  getEventBookingDetails,
  updateEventBookingStatus,
  cancelEventBooking,
  checkInEvent,
  addEventBookingReview
} from '../../controller/EventManager/eventBookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route POST /api/v1/events/bookings
 * @desc Create a new event booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createEventBooking);

/**
 * @route GET /api/v1/events/bookings/tourist
 * @desc Get all event bookings for authenticated tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristEventBookings);

/**
 * @route GET /api/v1/events/bookings/manager
 * @desc Get all event bookings for authenticated event manager
 * @access Private (Event Manager)
 */
router.get('/manager', verifyToken, getManagerEventBookings);

/**
 * @route GET /api/v1/events/bookings/:bookingId
 * @desc Get event booking details by ID
 * @access Private (Tourist or Manager)
 */
router.get('/:bookingId', verifyToken, getEventBookingDetails);

/**
 * @route PUT /api/v1/events/bookings/:bookingId/status
 * @desc Update event booking status
 * @access Private (Event Manager)
 */
router.put('/:bookingId/status', verifyToken, updateEventBookingStatus);

/**
 * @route PUT /api/v1/events/bookings/:bookingId/cancel
 * @desc Cancel event booking
 * @access Private (Tourist or Manager)
 */
router.put('/:bookingId/cancel', verifyToken, cancelEventBooking);

/**
 * @route POST /api/v1/events/bookings/:bookingId/checkin
 * @desc Check in to event
 * @access Private (Event Manager)
 */
router.post('/:bookingId/checkin', verifyToken, checkInEvent);

/**
 * @route POST /api/v1/events/bookings/:bookingId/review
 * @desc Add review to event booking
 * @access Private (Tourist)
 */
router.post('/:bookingId/review', verifyToken, addEventBookingReview);

export default router;