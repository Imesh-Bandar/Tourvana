import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createBooking,
  getBookingDetails,
  updateBookingStatus,
  getCustomerBookings,
  getProviderBookings,
  addBookingReview,
  getBookingAnalytics
} from '../../controller/Food/foodBooking.controller.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Customer routes
router.post('/create', createBooking);
router.get('/customer/list', getCustomerBookings);
router.post('/:bookingId/review', addBookingReview);

// Provider routes
router.get('/provider/list', getProviderBookings);
router.get('/provider/analytics', getBookingAnalytics);

// Shared routes
router.get('/:bookingId', getBookingDetails);
router.patch('/:bookingId/status', updateBookingStatus);

export default router;