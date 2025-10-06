import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  getAllTouristBookings,
  getTouristBookingStatistics,
  getAllProviderBookings,
  getTouristDashboard,
  getProviderDashboard
} from '../../controller/booking/UnifiedBookingController.js';

const router = express.Router();

/**
 * @route GET /api/v1/unified-bookings/tourist/all
 * @desc Get all bookings for a tourist (across all booking types)
 * @access Private (Tourist)
 * @query {string} [status] - Filter by status (pending, confirmed, rejected, etc.)
 * @query {string} [booking_type] - Filter by type (tour_guide, food_menu, food_package, event_ticket, food, event)
 * @query {number} [page=1] - Page number
 * @query {number} [limit=20] - Items per page
 * @query {string} [sort_by=createdAt] - Sort field
 */
router.get('/tourist/all', verifyToken, getAllTouristBookings);

/**
 * @route GET /api/v1/unified-bookings/tourist/statistics
 * @desc Get booking statistics for a tourist
 * @access Private (Tourist)
 * @query {string} [start_date] - Start date filter (YYYY-MM-DD)
 * @query {string} [end_date] - End date filter (YYYY-MM-DD)
 */
router.get('/tourist/statistics', verifyToken, getTouristBookingStatistics);

/**
 * @route GET /api/v1/unified-bookings/provider/all
 * @desc Get all bookings for a provider (across all booking types)
 * @access Private (Provider)
 * @query {string} [status] - Filter by status
 * @query {string} [booking_type] - Filter by type
 * @query {number} [page=1] - Page number
 * @query {number} [limit=20] - Items per page
 */
router.get('/provider/all', verifyToken, getAllProviderBookings);

/**
 * @route GET /api/v1/unified-bookings/tourist/dashboard
 * @desc Get dashboard data for tourists (recent bookings + statistics)
 * @access Private (Tourist)
 */
router.get('/tourist/dashboard', verifyToken, getTouristDashboard);

/**
 * @route GET /api/v1/unified-bookings/provider/dashboard
 * @desc Get dashboard data for providers (recent bookings + statistics)
 * @access Private (Provider)
 */
router.get('/provider/dashboard', verifyToken, getProviderDashboard);

export default router;
