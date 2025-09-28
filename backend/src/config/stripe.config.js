import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

// Payment configuration
export const paymentConfig = {
  currency: process.env.PAYMENT_CURRENCY || 'usd',
  successUrl: process.env.PAYMENT_SUCCESS_URL || 'http://localhost:3000/payment/success',
  cancelUrl: process.env.PAYMENT_CANCEL_URL || 'http://localhost:3000/payment/cancel',
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  // Payment method types to accept
  paymentMethodTypes: ['card', 'link', 'cashapp'],
  // Automatic tax calculation (optional)
  automaticTax: {
    enabled: false
  },
  // Invoice settings
  invoiceSettings: {
    daysUntilDue: 30,
    defaultPaymentMethod: 'card'
  }
};

// Export configured stripe instance
export default stripe;