import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createEventTicketBooking,
  getTouristEventTicketBookings,
  getProviderEventTicketBookings,
  getEventTicketBookingDetails,
  acceptEventTicketBooking,
  confirmEventTicketBooking,
  rejectEventTicketBooking,
  checkInEventTicketBooking,
  cancelEventTicketBooking
} from '../../controller/booking/EventTicketBookingController.js';

const router = express.Router();

/**
 * @route POST /api/v1/event-ticket-bookings
 * @desc Create a new event ticket booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createEventTicketBooking);

/**
 * @route GET /api/v1/event-ticket-bookings/tourist
 * @desc Get all event ticket bookings for tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristEventTicketBookings);

/**
 * @route GET /api/v1/event-ticket-bookings/provider
 * @desc Get all event ticket bookings for event manager
 * @access Private (Event Manager)
 */
router.get('/provider', verifyToken, getProviderEventTicketBookings);

/**
 * @route GET /api/v1/event-ticket-bookings/:bookingId
 * @desc Get booking details by ID
 * @access Private (Tourist or Event Manager)
 */
router.get('/:bookingId', verifyToken, getEventTicketBookingDetails);

/**
 * @route PUT /api/v1/event-ticket-bookings/:bookingId/accept
 * @desc Event manager accepts a booking
 * @access Private (Event Manager)
 */
router.put('/:bookingId/accept', verifyToken, acceptEventTicketBooking);

/**
 * @route PUT /api/v1/event-ticket-bookings/:bookingId/confirm
 * @desc Event manager confirms a booking
 * @access Private (Event Manager)
 */
router.put('/:bookingId/confirm', verifyToken, confirmEventTicketBooking);

/**
 * @route PUT /api/v1/event-ticket-bookings/:bookingId/reject
 * @desc Event manager rejects a booking
 * @access Private (Event Manager)
 */
router.put('/:bookingId/reject', verifyToken, rejectEventTicketBooking);

/**
 * @route PUT /api/v1/event-ticket-bookings/:bookingId/checkin
 * @desc Check-in attendee at event
 * @access Private (Event Manager)
 */
router.put('/:bookingId/checkin', verifyToken, checkInEventTicketBooking);

/**
 * @route PUT /api/v1/event-ticket-bookings/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist or Event Manager)
 */
router.put('/:bookingId/cancel', verifyToken, cancelEventTicketBooking);

export default router;
