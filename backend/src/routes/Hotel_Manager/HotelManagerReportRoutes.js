import express from 'express';
import { verifyToken, isHotelManager } from '../../middleware/auth.js';
import {
  generateHotelBookingReport,
  generateHotelIncomeReport,
  generateOccupancyReport
} from '../../controller/Hotel_Manager/reportController.js';

const router = express.Router();

// All routes require authentication and hotel manager role
router.use(verifyToken);
router.use(isHotelManager);

/**
 * @route GET /api/v1/hotel-manager/reports/bookings
 * @desc Generate booking report for hotel manager
 * @access Private (Hotel Manager only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} status - Booking status filter (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 * @query {string} include_details - Include booking details: true|false (default: true)
 */
router.get('/bookings', generateHotelBookingReport);

/**
 * @route GET /api/v1/hotel-manager/reports/income
 * @desc Generate income report for hotel manager
 * @access Private (Hotel Manager only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/income', generateHotelIncomeReport);

/**
 * @route GET /api/v1/hotel-manager/reports/occupancy
 * @desc Generate occupancy report for hotel manager
 * @access Private (Hotel Manager only)
 * @query {string} start_date - Start date (optional, defaults to 30 days ago)
 * @query {string} end_date - End date (optional, defaults to today)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/occupancy', generateOccupancyReport);

export default router;