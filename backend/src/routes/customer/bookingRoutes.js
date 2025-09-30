import express from 'express';
import { verifyToken, isCustomer } from '../../middleware/Auth/Verfiytoken.js';
import {
    createTourBooking,
    createFoodOrder,
    createEventBooking,
    createHotelBooking,
    getMyBookings,
    getBookingDetails,
    cancelBooking,
    updateBooking
} from "../../controllers/customer/bookingController.js";

const router = express.Router();

// Create bookings
router.post('/tour', verifyToken, isCustomer, createTourBooking);
router.post('/food', verifyToken, isCustomer, createFoodOrder);
router.post('/event', verifyToken, isCustomer, createEventBooking);
router.post('/hotel', verifyToken, isCustomer, createHotelBooking);

// Get customer's bookings
router.get('/my-bookings', verifyToken, isCustomer, getMyBookings);
router.get('/:bookingId', verifyToken, isCustomer, getBookingDetails);

// Update/cancel bookings
router.put('/:bookingId', verifyToken, isCustomer, updateBooking);
router.delete('/:bookingId', verifyToken, isCustomer, cancelBooking);

export default router;
