import express from 'express';
import {
  createBooking,
  getTouristBookings,
  getProviderBookings,
  getBookingById,
  approveBooking,
  rejectBooking,
  cancelBooking,
  getProviderBookingStats
} from '../../controller/booking/ProviderBookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Tourist routes
router.post('/', createBooking); // Create a new booking
router.get('/tourist/my-bookings', getTouristBookings); // Get all bookings for logged-in tourist
router.delete('/:id/cancel', cancelBooking); // Cancel a booking

// Provider routes
router.get('/provider/my-bookings', getProviderBookings); // Get all bookings for logged-in provider
router.get('/provider/stats', getProviderBookingStats); // Get booking statistics
router.put('/:id/approve', approveBooking); // Approve a booking
router.put('/:id/reject', rejectBooking); // Reject a booking

// Common routes
router.get('/:id', getBookingById); // Get booking by ID

export default router;