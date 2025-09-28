import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createPaymentIntent,
  confirmPayment,
  getPaymentDetails,
  getPaymentHistory,
  refundPayment,
  handleStripeWebhook
} from '../../controller/Payment/paymentController.js';

const router = express.Router();

// Public routes (webhooks)
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);

// Protected routes (require authentication)
router.use(verifyToken);

/**
 * @route POST /api/v1/payments/create-intent
 * @desc Create a payment intent for a booking
 * @access Private
 * @body {
 *   amount: number,
 *   currency?: string,
 *   booking_type: string,
 *   booking_id: string,
 *   payment_method_types?: string[]
 * }
 */
router.post('/create-intent', createPaymentIntent);

/**
 * @route PUT /api/v1/payments/confirm/:payment_intent_id
 * @desc Confirm a payment intent and update status
 * @access Private
 * @params payment_intent_id: string
 */
router.put('/confirm/:payment_intent_id', confirmPayment);

/**
 * @route GET /api/v1/payments/:payment_id
 * @desc Get payment details by ID
 * @access Private
 * @params payment_id: string
 */
router.get('/:payment_id', getPaymentDetails);

/**
 * @route GET /api/v1/payments/history/user
 * @desc Get user's payment history with pagination and filters
 * @access Private
 * @query {
 *   page?: number,
 *   limit?: number,
 *   status?: string,
 *   booking_type?: string,
 *   start_date?: string,
 *   end_date?: string
 * }
 */
router.get('/history/user', getPaymentHistory);

/**
 * @route POST /api/v1/payments/refund/:payment_id
 * @desc Process a refund for a payment
 * @access Private
 * @params payment_id: string
 * @body {
 *   amount?: number,
 *   reason?: string
 * }
 */
router.post('/refund/:payment_id', refundPayment);

export default router;