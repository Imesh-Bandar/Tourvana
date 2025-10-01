/**
 * Provider Report Routes
 * Handles report generation for providers
 */

import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
    generateBookingReport,
    generateIncomeReport
} from '../../controller/provider/reportController.js';

const router = express.Router();

// All routes require authentication as a provider
router.use(verifyToken);

/**
 * @route GET /api/v1/provider/reports/bookings
 * @desc Generate booking reports for the provider
 * @access Private (Any provider type)
 * @query {string} format - Output format (json, csv)
 * @query {string} startDate - Filter start date (YYYY-MM-DD)
 * @query {string} endDate - Filter end date (YYYY-MM-DD)
 * @query {string} status - Filter by booking status
 * @query {string} sortBy - Field to sort by
 * @query {string} sortOrder - Sort direction (asc, desc)
 */
router.get('/bookings', generateBookingReport);

/**
 * @route GET /api/v1/provider/reports/income
 * @desc Generate income reports for the provider
 * @access Private (Any provider type)
 * @query {string} format - Output format (json, csv)
 * @query {string} startDate - Filter start date (YYYY-MM-DD)
 * @query {string} endDate - Filter end date (YYYY-MM-DD)
 * @query {string} groupBy - Group revenue by (day, month, year)
 */
router.get('/income', generateIncomeReport);

export default router;