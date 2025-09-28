import stripe from '../config/stripe.config.js';
import { paymentConfig } from '../config/stripe.config.js';
import Payment from '../models/Payment/Payment.Model.js';

class PaymentService {
  /**
   * Create a Stripe customer for a user
   */
  async createCustomer(user) {
    try {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user._id.toString(),
          role: user.primary_role
        }
      });

      return customer;
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw new Error(`Failed to create customer: ${error.message}`);
    }
  }

  /**
   * Create a payment intent for direct charges
   */
  async createPaymentIntent(amount, customerId, metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: paymentConfig.currency,
        customer: customerId,
        automatic_payment_methods: {
          enabled: true,
        },
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString()
        }
      });

      return paymentIntent;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw new Error(`Failed to create payment intent: ${error.message}`);
    }
  }

  /**
   * Create a checkout session for complex payments
   */
  async createCheckoutSession(items, customerId, metadata = {}) {
    try {
      const lineItems = items.map(item => ({
        price_data: {
          currency: paymentConfig.currency,
          product_data: {
            name: item.name,
            description: item.description,
            images: item.images || []
          },
          unit_amount: Math.round(item.price * 100) // Convert to cents
        },
        quantity: item.quantity || 1
      }));

      const session = await stripe.checkout.sessions.create({
        payment_method_types: paymentConfig.paymentMethodTypes,
        line_items: lineItems,
        mode: 'payment',
        customer: customerId,
        success_url: `${paymentConfig.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: paymentConfig.cancelUrl,
        metadata: {
          ...metadata,
          timestamp: new Date().toISOString()
        }
      });

      return session;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw new Error(`Failed to create checkout session: ${error.message}`);
    }
  }

  /**
   * Retrieve a payment intent
   */
  async getPaymentIntent(paymentIntentId) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      console.error('Error retrieving payment intent:', error);
      throw new Error(`Failed to retrieve payment intent: ${error.message}`);
    }
  }

  /**
   * Confirm a payment intent
   */
  async confirmPayment(paymentIntentId, paymentMethodId) {
    try {
      const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: paymentMethodId
      });

      return paymentIntent;
    } catch (error) {
      console.error('Error confirming payment:', error);
      throw new Error(`Failed to confirm payment: ${error.message}`);
    }
  }

  /**
   * Process refund
   */
  async processRefund(paymentIntentId, amount = null, reason = 'requested_by_customer') {
    try {
      const refundData = {
        payment_intent: paymentIntentId,
        reason: reason
      };

      // If amount is specified, do partial refund
      if (amount) {
        refundData.amount = Math.round(amount * 100); // Convert to cents
      }

      const refund = await stripe.refunds.create(refundData);
      return refund;
    } catch (error) {
      console.error('Error processing refund:', error);
      throw new Error(`Failed to process refund: ${error.message}`);
    }
  }

  /**
   * Save payment to database
   */
  async savePaymentRecord(paymentData) {
    try {
      const payment = new Payment({
        user_id: paymentData.userId,
        stripe_payment_intent_id: paymentData.paymentIntentId,
        stripe_customer_id: paymentData.customerId,
        amount: paymentData.amount,
        currency: paymentData.currency || paymentConfig.currency,
        status: paymentData.status,
        payment_method: paymentData.paymentMethod,
        booking_type: paymentData.bookingType,
        booking_id: paymentData.bookingId,
        metadata: paymentData.metadata || {}
      });

      await payment.save();
      return payment;
    } catch (error) {
      console.error('Error saving payment record:', error);
      throw new Error(`Failed to save payment record: ${error.message}`);
    }
  }

  /**
   * Update payment status
   */
  async updatePaymentStatus(paymentId, status, additionalData = {}) {
    try {
      const payment = await Payment.findByIdAndUpdate(
        paymentId,
        {
          status: status,
          ...additionalData,
          updated_at: new Date()
        },
        { new: true }
      );

      if (!payment) {
        throw new Error('Payment record not found');
      }

      return payment;
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw new Error(`Failed to update payment status: ${error.message}`);
    }
  }

  /**
   * Get payment history for a user
   */
  async getUserPaymentHistory(userId, filters = {}) {
    try {
      const query = { user_id: userId };

      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.bookingType) {
        query.booking_type = filters.bookingType;
      }

      if (filters.startDate && filters.endDate) {
        query.created_at = {
          $gte: new Date(filters.startDate),
          $lte: new Date(filters.endDate)
        };
      }

      const payments = await Payment.find(query)
        .sort({ created_at: -1 })
        .limit(filters.limit || 50);

      return payments;
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw new Error(`Failed to fetch payment history: ${error.message}`);
    }
  }

  /**
   * Create payment method
   */
  async createPaymentMethod(cardDetails) {
    try {
      const paymentMethod = await stripe.paymentMethods.create({
        type: 'card',
        card: {
          number: cardDetails.number,
          exp_month: cardDetails.expMonth,
          exp_year: cardDetails.expYear,
          cvc: cardDetails.cvc
        }
      });

      return paymentMethod;
    } catch (error) {
      console.error('Error creating payment method:', error);
      throw new Error(`Failed to create payment method: ${error.message}`);
    }
  }

  /**
   * Attach payment method to customer
   */
  async attachPaymentMethod(paymentMethodId, customerId) {
    try {
      const paymentMethod = await stripe.paymentMethods.attach(
        paymentMethodId,
        { customer: customerId }
      );

      return paymentMethod;
    } catch (error) {
      console.error('Error attaching payment method:', error);
      throw new Error(`Failed to attach payment method: ${error.message}`);
    }
  }

  /**
   * List customer payment methods
   */
  async listPaymentMethods(customerId) {
    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card'
      });

      return paymentMethods.data;
    } catch (error) {
      console.error('Error listing payment methods:', error);
      throw new Error(`Failed to list payment methods: ${error.message}`);
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(payload, signature) {
    try {
      const event = stripe.webhooks.constructEvent(
        payload,
        signature,
        paymentConfig.webhookSecret
      );
      return event;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      throw new Error('Invalid webhook signature');
    }
  }
}

export default new PaymentService();