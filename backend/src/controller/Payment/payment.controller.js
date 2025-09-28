import { paymentConfig } from '../../config/payment.config.js';
import Payment from '../../models/Payment/Payment.model.js';
import Transaction from '../../models/Payment/Transaction.model.js';
import User from '../../models/Auth/User.Model.js';

// Create payment intent
export const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'usd', description, metadata } = req.body;
    const userId = req.user.id;

    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required'
      });
    }

    // Create payment intent with Stripe
    const paymentIntent = await paymentConfig.stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      metadata: {
        user_id: userId,
        ...metadata
      },
      description: description || 'Tourvana Payment'
    });

    // Save payment record to database
    const payment = new Payment({
      user_id: userId,
      stripe_payment_intent_id: paymentIntent.id,
      amount: amount,
      currency: currency.toLowerCase(),
      description: description || 'Tourvana Payment',
      metadata: metadata || {},
      status: 'pending'
    });

    await payment.save();

    res.status(201).json({
      success: true,
      message: 'Payment intent created successfully',
      data: {
        client_secret: paymentIntent.client_secret,
        payment_id: payment._id,
        amount: payment.amount,
        currency: payment.currency
      }
    });

  } catch (error) {
    console.error('Payment intent creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: error.message
    });
  }
};

// Confirm payment
export const confirmPayment = async (req, res) => {
  try {
    const { payment_intent_id } = req.body;

    if (!payment_intent_id) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent ID is required'
      });
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await paymentConfig.stripe.paymentIntents.retrieve(payment_intent_id);

    // Find payment in database
    const payment = await Payment.findOne({ stripe_payment_intent_id: payment_intent_id });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Update payment status based on Stripe status
    let paymentStatus = 'pending';
    switch (paymentIntent.status) {
      case 'succeeded':
        paymentStatus = 'succeeded';
        break;
      case 'requires_payment_method':
      case 'requires_confirmation':
        paymentStatus = 'processing';
        break;
      case 'canceled':
        paymentStatus = 'cancelled';
        break;
      default:
        paymentStatus = 'failed';
    }

    payment.status = paymentStatus;
    await payment.save();

    // Create transaction record
    const transaction = new Transaction({
      payment_id: payment._id,
      user_id: payment.user_id,
      transaction_type: 'payment',
      amount: payment.amount,
      currency: payment.currency,
      status: paymentStatus === 'succeeded' ? 'completed' : 'failed',
      stripe_transaction_id: payment_intent_id,
      description: payment.description,
      gateway_response: paymentIntent
    });

    await transaction.save();

    res.json({
      success: true,
      message: 'Payment status updated',
      data: {
        payment_id: payment._id,
        status: payment.status,
        amount: payment.amount
      }
    });

  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: error.message
    });
  }
};

// Get payment history
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const query = { user_id: userId };
    if (status) {
      query.status = status;
    }

    const payments = await Payment.find(query)
      .sort({ created_at: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user_id', 'name email')
      .exec();

    const total = await Payment.countDocuments(query);

    res.json({
      success: true,
      data: {
        payments,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve payment history',
      error: error.message
    });
  }
};

// Process refund
export const processRefund = async (req, res) => {
  try {
    const { payment_id, amount, reason } = req.body;
    const userId = req.user.id;

    const payment = await Payment.findOne({ _id: payment_id, user_id: userId });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Only successful payments can be refunded'
      });
    }

    const refundAmount = amount || payment.amount;

    // Create refund with Stripe
    const refund = await paymentConfig.stripe.refunds.create({
      payment_intent: payment.stripe_payment_intent_id,
      amount: Math.round(refundAmount * 100), // Convert to cents
      reason: reason || 'requested_by_customer'
    });

    // Update payment record
    payment.refund_amount = refundAmount;
    payment.refund_reason = reason;
    payment.refunded_at = new Date();
    payment.status = refundAmount === payment.amount ? 'refunded' : 'succeeded';
    await payment.save();

    // Create transaction record
    const transaction = new Transaction({
      payment_id: payment._id,
      user_id: payment.user_id,
      transaction_type: refundAmount === payment.amount ? 'refund' : 'partial_refund',
      amount: refundAmount,
      currency: payment.currency,
      status: 'completed',
      stripe_transaction_id: refund.id,
      description: `Refund for ${payment.description}`,
      gateway_response: refund
    });

    await transaction.save();

    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: {
        refund_id: refund.id,
        amount: refundAmount,
        status: refund.status
      }
    });

  } catch (error) {
    console.error('Refund processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process refund',
      error: error.message
    });
  }
};

// Webhook handler for Stripe events
export const handleWebhook = async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const endpointSecret = paymentConfig.webhookSecret;

    let event;

    try {
      event = paymentConfig.stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });

  } catch (error) {
    console.error('Webhook handling error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook handling failed',
      error: error.message
    });
  }
};

// Helper function to handle successful payment
const handlePaymentSucceeded = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ 
      stripe_payment_intent_id: paymentIntent.id 
    });

    if (payment) {
      payment.status = 'succeeded';
      await payment.save();

      // Update related booking/order status
      await updateRelatedBookingStatus(payment);
    }
  } catch (error) {
    console.error('Error handling payment succeeded:', error);
  }
};

// Helper function to handle failed payment
const handlePaymentFailed = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ 
      stripe_payment_intent_id: paymentIntent.id 
    });

    if (payment) {
      payment.status = 'failed';
      payment.failure_reason = paymentIntent.last_payment_error?.message || 'Payment failed';
      await payment.save();
    }
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
};

// Helper function to update related booking/order status
const updateRelatedBookingStatus = async (payment) => {
  try {
    const { metadata } = payment;

    // Update event booking
    if (metadata.event_booking_id) {
      const EventBooking = (await import('../../models/EventBookings/EventBooking.js')).default;
      await EventBooking.findByIdAndUpdate(metadata.event_booking_id, {
        payment_status: 'paid',
        payment_id: payment._id
      });
    }

    // Update food order
    if (metadata.order_id) {
      const FoodOrder = (await import('../../models/Food/FoodOrder.Model.js')).default;
      await FoodOrder.findByIdAndUpdate(metadata.order_id, {
        payment_status: 'completed',
        payment_id: payment._id
      });
    }

    // Add more booking types as needed
  } catch (error) {
    console.error('Error updating related booking status:', error);
  }
};