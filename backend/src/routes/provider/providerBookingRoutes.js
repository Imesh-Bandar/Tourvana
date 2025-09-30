import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  getProviderBookings,
  approveBooking,
  rejectBooking,
  updateBookingStatus,
  getBookingStats
} from '../../controller/provider/providerBookingController.js';

const router = express.Router();

// Middleware to verify provider (tour_guide, hotel_manager, food_provider, event_manager)
const isProvider = (req, res, next) => {
  const allowedRoles = ['tour_guide', 'hotel_manager', 'food_provider', 'event_manager'];
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Provider role required.'
    });
  }
  next();
};

// Get all bookings/orders for provider
router.get('/', verifyToken, isProvider, getProviderBookings);

// Get booking statistics
router.get('/stats', verifyToken, isProvider, getBookingStats);

// Approve booking
router.put('/:bookingId/approve', verifyToken, isProvider, approveBooking);

// Reject booking
router.put('/:bookingId/reject', verifyToken, isProvider, rejectBooking);

// Update booking status
router.put('/:bookingId/status', verifyToken, isProvider, updateBookingStatus);

export default router;