import express from 'express';
import PaymentController from '../../controller/payment/payment.controller.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// Payment intent and checkout
router.post('/create-payment-intent', verifyToken, PaymentController.createPaymentIntent);
router.post('/create-checkout-session', verifyToken, PaymentController.createCheckoutSession);
router.post('/confirm-payment', verifyToken, PaymentController.confirmPayment);

// Refunds
router.post('/refund', verifyToken, PaymentController.processRefund);

// Payment history and details
router.get('/history', verifyToken, PaymentController.getPaymentHistory);
router.get('/details/:payment_id', verifyToken, PaymentController.getPaymentDetails);

// Payment methods
router.post('/payment-methods/add', verifyToken, PaymentController.addPaymentMethod);
router.get('/payment-methods', verifyToken, PaymentController.listPaymentMethods);

// Statistics (Admin or own stats)
router.get('/statistics', verifyToken, PaymentController.getPaymentStatistics);

// Stripe webhook (no auth required)
router.post('/webhook', 
  express.raw({ type: 'application/json' }), 
  (req, res, next) => {
    req.rawBody = req.body;
    next();
  },
  PaymentController.handleWebhook
);

export default router;