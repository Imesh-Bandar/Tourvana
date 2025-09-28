import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
});

// Payment configuration
export const paymentConfig = {
  stripe,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  currency: process.env.PAYMENT_CURRENCY || 'usd',
  successUrl: process.env.PAYMENT_SUCCESS_URL || 'http://localhost:3000/payment/success',
  cancelUrl: process.env.PAYMENT_CANCEL_URL || 'http://localhost:3000/payment/cancel',
};

export default paymentConfig;