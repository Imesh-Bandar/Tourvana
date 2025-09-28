import Stripe from 'stripe';
import Payment from '../../models/Payment/Payment.model.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import User from '../../models/Auth/User.Model.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Create a payment intent for food booking
 */
export const createPaymentIntent = async (req, res) => {
  try {
    const { booking_id, amount, currency = 'usd' } = req.body;
    const user_id = req.user.id;

    // Verify booking exists and belongs to user
    const booking = await FoodBooking.findOne({
      _id: booking_id,
      user_id: user_id
    }).populate('provider_id', 'roles.food_provider');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Create payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency,
      metadata: {
        booking_id: booking_id.toString(),
        user_id: user_id.toString(),
        provider_id: booking.provider_id._id.toString()
      },
      description: `Food order from ${booking.provider_id.roles.food_provider.business_name}`
    });

    // Create payment record
    const payment = new Payment({
      user_id: user_id,
      provider_id: booking.provider_id._id,
      booking_id: booking_id,
      stripe_payment_intent_id: paymentIntent.id,
      amount: amount,
      currency: currency,
      description: `Food order from ${booking.provider_id.roles.food_provider.business_name}`,
      metadata: {
        booking_id: booking_id.toString()
      }
    });

    await payment.save();

    res.status(200).json({
      success: true,
      data: {
        client_secret: paymentIntent.client_secret,
        payment_id: payment._id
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

/**
 * Confirm payment and update booking status
 */
export const confirmPayment = async (req, res) => {
  try {
    const { payment_intent_id } = req.body;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent_id);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment not successful'
      });
    }

    // Update payment record
    const payment = await Payment.findOneAndUpdate(
      { stripe_payment_intent_id: payment_intent_id },
      { 
        status: 'succeeded',
        payment_method: paymentIntent.payment_method
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found'
      });
    }

    // Update booking status
    await FoodBooking.findByIdAndUpdate(payment.booking_id, {
      status: 'confirmed',
      payment_status: 'paid'
    });

    res.status(200).json({
      success: true,
      message: 'Payment confirmed successfully',
      data: payment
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

/**
 * Process refund for a booking
 */
export const processRefund = async (req, res) => {
  try {
    const { payment_id, amount, reason } = req.body;
    const user_id = req.user.id;

    const payment = await Payment.findOne({
      _id: payment_id,
      user_id: user_id,
      status: 'succeeded'
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found or not eligible for refund'
      });
    }

    const refundAmount = amount || payment.amount;

    // Process refund with Stripe
    const refund = await stripe.refunds.create({
      payment_intent: payment.stripe_payment_intent_id,
      amount: Math.round(refundAmount * 100), // Convert to cents
      reason: reason || 'requested_by_customer'
    });

    // Update payment record
    payment.status = 'refunded';
    payment.refund_amount = refundAmount;
    payment.refund_reason = reason;
    payment.refunded_at = new Date();
    await payment.save();

    // Update booking status
    await FoodBooking.findByIdAndUpdate(payment.booking_id, {
      status: 'cancelled',
      payment_status: 'refunded',
      cancellation_reason: reason || 'Refund processed',
      cancelled_by: user_id,
      cancelled_at: new Date()
    });

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      data: {
        refund_id: refund.id,
        amount: refundAmount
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

/**
 * Get payment history for user
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const payments = await Payment.find({ user_id })
      .populate('provider_id', 'name roles.food_provider.business_name')
      .populate('booking_id', 'food_items status')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments({ user_id });

    res.status(200).json({
      success: true,
      data: {
        payments,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      }
    });

  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment history',
      error: error.message
    });
  }
};

/**
 * Get payment details by ID
 */
export const getPaymentDetails = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const user_id = req.user.id;

    const payment = await Payment.findOne({
      _id: payment_id,
      user_id: user_id
    }).populate('provider_id', 'name roles.food_provider.business_name')
      .populate('booking_id', 'food_items status delivery_address');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });

  } catch (error) {
    console.error('Payment details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
      error: error.message
    });
  }
};