import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createPaymentIntent,
  confirmPayment,
  processRefund,
  createConnectedAccount,
  getStripeDashboardLink,
  handleStripeWebhook,
  getPaymentHistory
} from '../../controller/Payment/stripePayment.controller.js';

const router = express.Router();

// Webhook endpoint (no authentication, but signature verification)
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

// All other routes require authentication
router.use(verifyToken);

// Payment processing
router.post('/create-intent', createPaymentIntent);
router.post('/confirm', confirmPayment);
router.post('/refund', processRefund);
router.get('/history', getPaymentHistory);

// Provider connected accounts
router.post('/connected-account/create', createConnectedAccount);
router.get('/connected-account/dashboard', getStripeDashboardLink);

export default router;