import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  handleBookingAction,
  updateBookingStatus
} from '../../controller/booking/BookingActionController.js';

const router = express.Router();

/**
 * @route PUT /api/v1/booking-actions/:bookingType/:bookingId/:action
 * @desc Handle booking actions (accept, reject, confirm, cancel, checkin)
 * @access Private (Provider or Tourist based on action)
 * @param {string} bookingType - tour_guide, food_menu, food_package, event_ticket
 * @param {string} bookingId - Booking ID
 * @param {string} action - accept, reject, confirm, cancel, checkin
 * @body {string} [response_message] - Provider response message
 * @body {string} [estimated_time] - Estimated preparation time
 * @body {string} [cancellation_reason] - Reason for cancellation
 * @body {string} [confirmation_code] - Confirmation code for check-in
 */
router.put('/:bookingType/:bookingId/:action', verifyToken, handleBookingAction);

/**
 * @route PUT /api/v1/booking-actions/:bookingType/:bookingId/status
 * @desc Update booking operational status (preparing, ready, delivered, completed)
 * @access Private (Provider)
 * @param {string} bookingType - food_menu, food_package
 * @param {string} bookingId - Booking ID
 * @body {string} status - preparing, ready, delivered, completed
 */
router.put('/:bookingType/:bookingId/status', verifyToken, updateBookingStatus);

export default router;