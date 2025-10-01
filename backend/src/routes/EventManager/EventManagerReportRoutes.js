import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  generateEventBookingReport,
  generateEventIncomeReport,
  generateEventTicketList
} from '../../controller/EventManager/reportController.js';

const router = express.Router();

// All routes require authentication and event manager role
router.use(verifyToken);

/**
 * @route GET /api/v1/event-manager/reports/bookings
 * @desc Generate booking report for event manager
 * @access Private (Event Manager only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} status - Booking status filter (optional)
 * @query {string} event_id - Specific event filter (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 * @query {string} include_details - Include booking details: true|false (default: true)
 */
router.get('/bookings', generateEventBookingReport);

/**
 * @route GET /api/v1/event-manager/reports/income
 * @desc Generate income report for event manager
 * @access Private (Event Manager only)
 * @query {string} start_date - Start date (optional)
 * @query {string} end_date - End date (optional)
 * @query {string} format - Response format: json|pdf (default: json)
 */
router.get('/income', generateEventIncomeReport);

/**
 * @route GET /api/v1/event-manager/reports/events/:eventId/tickets
 * @desc Generate ticket order list for specific event (PDF)
 * @access Private (Event Manager only)
 * @param {string} eventId - Event ID
 * @query {string} status - Booking status filter (optional)
 */
router.get('/events/:eventId/tickets', generateEventTicketList);

export default router;