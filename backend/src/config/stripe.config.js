import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16', // Use the latest API version
});

// Stripe configuration constants
export const STRIPE_CONFIG = {
  // Currency settings
  DEFAULT_CURRENCY: 'usd',
  SUPPORTED_CURRENCIES: ['usd', 'lkr', 'eur', 'gbp'],
  
  // Payment method types
  PAYMENT_METHOD_TYPES: ['card'],
  
  // Webhook settings
  WEBHOOK_TOLERANCE: 300, // 5 minutes tolerance for webhook timestamps
  
  // Fee structure (in percentage)
  PLATFORM_FEE_PERCENTAGE: 2.5, // 2.5% platform fee
  
  // Minimum and maximum amounts (in cents)
  MIN_PAYMENT_AMOUNT: {
    usd: 50,   // $0.50
    lkr: 100,  // Rs. 1.00
    eur: 50,   // €0.50
    gbp: 30    // £0.30
  },
  MAX_PAYMENT_AMOUNT: {
    usd: 99999900,   // $999,999.00
    lkr: 199999900,  // Rs. 1,999,999.00
    eur: 99999900,   // €999,999.00
    gbp: 99999900    // £999,999.00
  }
};

// Helper functions for amount conversion
export const convertToStripeAmount = (amount, currency = 'usd') => {
  // Stripe expects amounts in cents (or smallest currency unit)
  const multipliers = {
    usd: 100,
    eur: 100,
    gbp: 100,
    lkr: 100 // Sri Lankan Rupee also uses 2 decimal places
  };
  
  return Math.round(amount * (multipliers[currency.toLowerCase()] || 100));
};

export const convertFromStripeAmount = (amount, currency = 'usd') => {
  const divisors = {
    usd: 100,
    eur: 100,
    gbp: 100,
    lkr: 100
  };
  
  return amount / (divisors[currency.toLowerCase()] || 100);
};

// Validate payment amount
export const validatePaymentAmount = (amount, currency = 'usd') => {
  const stripeAmount = convertToStripeAmount(amount, currency);
  const minAmount = STRIPE_CONFIG.MIN_PAYMENT_AMOUNT[currency.toLowerCase()];
  const maxAmount = STRIPE_CONFIG.MAX_PAYMENT_AMOUNT[currency.toLowerCase()];
  
  if (stripeAmount < minAmount) {
    throw new Error(`Payment amount too small. Minimum amount is ${convertFromStripeAmount(minAmount, currency)} ${currency.toUpperCase()}`);
  }
  
  if (stripeAmount > maxAmount) {
    throw new Error(`Payment amount too large. Maximum amount is ${convertFromStripeAmount(maxAmount, currency)} ${currency.toUpperCase()}`);
  }
  
  return true;
};

// Calculate platform fee
export const calculatePlatformFee = (amount, currency = 'usd') => {
  const feeAmount = amount * (STRIPE_CONFIG.PLATFORM_FEE_PERCENTAGE / 100);
  return Math.round(feeAmount * 100) / 100; // Round to 2 decimal places
};

// Create payment metadata
export const createPaymentMetadata = (bookingType, bookingId, userId, additionalData = {}) => {
  return {
    booking_type: bookingType,
    booking_id: bookingId.toString(),
    user_id: userId.toString(),
    platform: 'tourvana',
    created_at: new Date().toISOString(),
    ...additionalData
  };
};

// Webhook event types we handle
export const WEBHOOK_EVENTS = {
  PAYMENT_INTENT_SUCCEEDED: 'payment_intent.succeeded',
  PAYMENT_INTENT_PAYMENT_FAILED: 'payment_intent.payment_failed',
  PAYMENT_INTENT_CANCELED: 'payment_intent.canceled',
  CHARGE_SUCCEEDED: 'charge.succeeded',
  CHARGE_FAILED: 'charge.failed',
  CHARGE_DISPUTE_CREATED: 'charge.dispute.created',
  INVOICE_PAYMENT_SUCCEEDED: 'invoice.payment_succeeded',
  INVOICE_PAYMENT_FAILED: 'invoice.payment_failed'
};

export default stripe;