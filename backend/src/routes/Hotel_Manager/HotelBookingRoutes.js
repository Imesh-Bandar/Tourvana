import express from 'express';
import {
  createHotelBooking,
  getTouristHotelBookings,
  getManagerHotelBookings,
  getHotelBookingDetails,
  updateHotelBookingStatus,
  checkIn,
  checkOut,
  cancelHotelBooking,
  addHotelBookingReview
} from '../../controller/Hotel_Manager/hotelBookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * @route POST /api/v1/hotels/bookings
 * @desc Create a new hotel/room booking
 * @access Private (Tourist)
 */
router.post('/', verifyToken, createHotelBooking);

/**
 * @route GET /api/v1/hotels/bookings/tourist
 * @desc Get all hotel bookings for authenticated tourist
 * @access Private (Tourist)
 */
router.get('/tourist', verifyToken, getTouristHotelBookings);

/**
 * @route GET /api/v1/hotels/bookings/manager
 * @desc Get all hotel bookings for authenticated hotel manager
 * @access Private (Hotel Manager)
 */
router.get('/manager', verifyToken, getManagerHotelBookings);

/**
 * @route GET /api/v1/hotels/bookings/:bookingId
 * @desc Get hotel booking details by ID
 * @access Private (Tourist or Manager)
 */
router.get('/:bookingId', verifyToken, getHotelBookingDetails);

/**
 * @route PUT /api/v1/hotels/bookings/:bookingId/status
 * @desc Update hotel booking status
 * @access Private (Hotel Manager)
 */
router.put('/:bookingId/status', verifyToken, updateHotelBookingStatus);

/**
 * @route POST /api/v1/hotels/bookings/:bookingId/checkin
 * @desc Check in guest
 * @access Private (Hotel Manager)
 */
router.post('/:bookingId/checkin', verifyToken, checkIn);

/**
 * @route POST /api/v1/hotels/bookings/:bookingId/checkout
 * @desc Check out guest
 * @access Private (Hotel Manager)
 */
router.post('/:bookingId/checkout', verifyToken, checkOut);

/**
 * @route PUT /api/v1/hotels/bookings/:bookingId/cancel
 * @desc Cancel hotel booking
 * @access Private (Tourist or Manager)
 */
router.put('/:bookingId/cancel', verifyToken, cancelHotelBooking);

/**
 * @route POST /api/v1/hotels/bookings/:bookingId/review
 * @desc Add review to hotel booking
 * @access Private (Tourist)
 */
router.post('/:bookingId/review', verifyToken, addHotelBookingReview);

export default router;