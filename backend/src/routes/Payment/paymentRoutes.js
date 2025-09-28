import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createPaymentIntent,
  confirmPayment,
  getPaymentHistory,
  processRefund,
  handleWebhook
} from '../../controller/Payment/payment.controller.js';

const router = express.Router();

// Webhook endpoint (no auth required)
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

// Protected routes
router.use(verifyToken);

// Create payment intent
router.post('/create-intent', createPaymentIntent);

// Confirm payment
router.post('/confirm', confirmPayment);

// Get payment history
router.get('/history', getPaymentHistory);

// Process refund
router.post('/refund', processRefund);

export default router;