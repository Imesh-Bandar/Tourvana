/**
 * Booking routes for managing tourist bookings and provider responses
 */

import express from 'express';
import {
    createBooking,
    getTouristBookings,
    getProviderBookings,
    confirmBooking,
    rejectBooking,
    cancelBooking,
    getBookingDetails,
    getProviderStats
} from '../../controller/booking/bookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route POST /api/v1/bookings/create
 * @desc Create a new booking request
 * @access Private (Tourist only)
 * @body {string} provider_id - ID of the provider
 * @body {string} provider_type - Type of provider (food_provider, tour_guide, event_manager, hotel_manager)
 * @body {string} service_date - Date of service (YYYY-MM-DD)
 * @body {string} service_time - Time of service (HH:MM)
 * @body {number} duration - Duration in hours
 * @body {number} group_size - Number of people
 * @body {number} total_cost - Estimated total cost
 * @body {string} contact_number - Tourist contact number
 * @body {string} contact_email - Tourist contact email
 * @body {string} location - Service location/meeting point
 * @body {string} [special_requests] - Special requests
 * @body {string} [additional_info] - Additional information
 */
router.post('/create', verifyToken, createBooking);

/**
 * @route GET /api/v1/bookings/tourist
 * @desc Get all bookings for the authenticated tourist
 * @access Private (Tourist only)
 * @query {string} [status] - Filter by status (pending, confirmed, rejected, cancelled, completed)
 * @query {number} [page=1] - Page number
 * @query {number} [limit=10] - Items per page
 */
router.get('/tourist', verifyToken, getTouristBookings);

/**
 * @route GET /api/v1/bookings/provider
 * @desc Get all bookings for the authenticated provider
 * @access Private (Provider only)
 * @query {string} [status] - Filter by status (pending, confirmed, rejected, cancelled, completed)
 * @query {number} [page=1] - Page number
 * @query {number} [limit=10] - Items per page
 */
router.get('/provider', verifyToken, getProviderBookings);

/**
 * @route PUT /api/v1/bookings/:bookingId/confirm
 * @desc Confirm a booking request
 * @access Private (Provider only)
 * @param {string} bookingId - Booking ID
 * @body {number} [final_cost] - Final cost (if different from initial estimate)
 * @body {string} [provider_response] - Provider message to tourist
 */
router.put('/:bookingId/confirm', verifyToken, confirmBooking);

/**
 * @route PUT /api/v1/bookings/:bookingId/reject
 * @desc Reject a booking request
 * @access Private (Provider only)
 * @param {string} bookingId - Booking ID
 * @body {string} [provider_response] - Reason for rejection
 */
router.put('/:bookingId/reject', verifyToken, rejectBooking);

/**
 * @route PUT /api/v1/bookings/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist or Provider)
 * @param {string} bookingId - Booking ID
 * @body {string} [cancellation_reason] - Reason for cancellation
 */
router.put('/:bookingId/cancel', verifyToken, cancelBooking);

/**
 * @route GET /api/v1/bookings/:bookingId
 * @desc Get booking details by ID
 * @access Private (Tourist or Provider involved in the booking)
 * @param {string} bookingId - Booking ID
 */
router.get('/:bookingId', verifyToken, getBookingDetails);

/**
 * @route GET /api/v1/bookings/provider/stats
 * @desc Get booking statistics for provider
 * @access Private (Provider only)
 * @query {string} [startDate] - Start date for stats (YYYY-MM-DD)
 * @query {string} [endDate] - End date for stats (YYYY-MM-DD)
 */
router.get('/provider/stats', verifyToken, getProviderStats);

export default router;