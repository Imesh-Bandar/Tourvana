import express from 'express';
import {
  createBooking,
  getTouristBookings,
  getManagerBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  checkIn,
  addReview
} from '../../controller/EventManager/eventBookingController.js';
import { verifyToken, authorizeRoles } from '../../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Tourist routes
router.post('/', authorizeRoles('tourist'), createBooking);
router.get('/tourist', authorizeRoles('tourist'), getTouristBookings);
router.put('/:id/cancel', authorizeRoles('tourist'), cancelBooking);
router.post('/:id/review', authorizeRoles('tourist'), addReview);

// Event Manager routes
router.get('/manager', authorizeRoles('event_manager'), getManagerBookings);
router.put('/:id/status', authorizeRoles('event_manager'), updateBookingStatus);
router.post('/:id/check-in', authorizeRoles('event_manager'), checkIn);

// Common routes - authorization handled in controller
router.get('/:id', getBookingById);

export default router;