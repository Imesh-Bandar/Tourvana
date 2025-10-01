import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  generateBookingReport,
  generateIncomeReport,
  generatePackageReport
} from '../../controller/TourGuide/reportController.js';

const router = express.Router();

// All routes require authentication and tour guide role
router.use(verifyToken);

/**
 * @route GET /api/v1/tour-guide/reports/bookings
 * @desc Generate booking report for tour guide
 * @access Private (Tour Guide only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} status - Booking status filter (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 * @query {string} include_details - Include booking details: true|false (default: true)
 */
router.get('/bookings', generateBookingReport);

/**
 * @route GET /api/v1/tour-guide/reports/income
 * @desc Generate income report for tour guide
 * @access Private (Tour Guide only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/income', generateIncomeReport);

/**
 * @route GET /api/v1/tour-guide/reports/packages
 * @desc Generate package performance report for tour guide
 * @access Private (Tour Guide only)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/packages', generatePackageReport);

export default router;