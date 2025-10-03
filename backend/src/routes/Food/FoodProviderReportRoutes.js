import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  generateFoodBookingReport,
  generateFoodIncomeReport,
  generateMenuPerformanceReport
} from '../../controller/Food/reportController.js';
 

const router = express.Router();

// All routes require authentication and food provider role
router.use(verifyToken);

/**
 * @route GET /api/v1/food-provider/reports/bookings
 * @desc Generate booking report for food provider
 * @access Private (Food Provider only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} status - Booking status filter (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 * @query {string} include_details - Include booking details: true|false (default: true)
 */
router.get('/bookings', generateFoodBookingReport);

/**
 * @route GET /api/v1/food-provider/reports/income
 * @desc Generate income report for food provider
 * @access Private (Food Provider only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/income', generateFoodIncomeReport);

/**
 * @route GET /api/v1/food-provider/reports/menu
 * @desc Generate menu performance report for food provider
 * @access Private (Food Provider only)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/menu', generateMenuPerformanceReport);

export default router;