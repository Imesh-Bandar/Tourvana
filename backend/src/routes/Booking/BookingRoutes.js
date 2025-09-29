import express from 'express';
import {
    createBooking,
    getTouristBookings,
    getProviderBookings,
    updateBookingStatus,
    getBookingDetails,
    cancelBooking
} from '../../controller/booking/bookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route POST /api/v1/bookings
 * @desc Create a new booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createBooking);

/**
 * @route GET /api/v1/bookings/tourist
 * @desc Get bookings for the current tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristBookings);

/**
 * @route GET /api/v1/bookings/provider
 * @desc Get bookings for the current service provider
 * @access Private (Service Provider)
 */
router.get('/provider', verifyToken, getProviderBookings);

/**
 * @route GET /api/v1/bookings/:bookingId
 * @desc Get booking details
 * @access Private (Tourist/Service Provider)
 */
router.get('/:bookingId', verifyToken, getBookingDetails);

/**
 * @route PUT /api/v1/bookings/:bookingId/status
 * @desc Update booking status
 * @access Private (Tourist/Service Provider)
 */
router.put('/:bookingId/status', verifyToken, updateBookingStatus);

/**
 * @route PUT /api/v1/bookings/:bookingId/cancel
 * @desc Cancel a booking
 * @access Private (Tourist/Service Provider)
 */
router.put('/:bookingId/cancel', verifyToken, cancelBooking);

export default router;