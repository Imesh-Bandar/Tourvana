import stripe from '../../config/stripe.config.js';
import FoodBooking from '../../models/Food/FoodBooking.Model.js';
import FoodProvider from '../../models/Food/FoodProvider.Model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Create a payment intent for a booking
 */
export const createPaymentIntent = async (req, res) => {
  try {
    const {
      amount,
      currency = 'usd',
      booking_id,
      provider_id,
      metadata = {}
    } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount"
      });
    }

    // Get provider's Stripe account if they have one (for connected accounts)
    let transferData = null;
    if (provider_id) {
      const provider = await FoodProvider.findById(provider_id);
      if (provider && provider.stripe_account_id) {
        // Calculate platform fee (e.g., 10%)
        const platformFee = Math.round(amount * 0.10);
        transferData = {
          destination: provider.stripe_account_id,
          amount: amount - platformFee // Transfer amount after platform fee
        };
      }
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency,
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        ...metadata,
        booking_id: booking_id || '',
        customer_id: req.user._id.toString(),
        provider_id: provider_id || ''
      },
      ...(transferData && { transfer_data: transferData })
    });

    // Update booking with payment intent ID if booking exists
    if (booking_id) {
      await FoodBooking.findByIdAndUpdate(booking_id, {
        'payment_details.stripe_payment_intent_id': paymentIntent.id,
        'payment_details.amount': amount,
        'payment_details.currency': currency,
        'payment_details.status': 'processing'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        client_secret: paymentIntent.client_secret,
        payment_intent_id: paymentIntent.id,
        amount: amount,
        currency: currency
      }
    });
  } catch (error) {
    console.error("Create payment intent error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create payment intent",
      error: error.message
    });
  }
};

/**
 * Confirm payment and update booking status
 */
export const confirmPayment = async (req, res) => {
  try {
    const { payment_intent_id, booking_id } = req.body;

    if (!payment_intent_id) {
      return res.status(400).json({
        success: false,
        message: "Payment intent ID is required"
      });
    }

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent_id);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: `Payment status is ${paymentIntent.status}, not succeeded`
      });
    }

    // Update booking if provided
    if (booking_id) {
      const booking = await FoodBooking.findByIdAndUpdate(
        booking_id,
        {
          'payment_details.status': 'succeeded',
          'payment_details.stripe_charge_id': paymentIntent.latest_charge,
          'payment_details.processed_at': new Date(),
          'status': 'confirmed'
        },
        { new: true }
      );

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment confirmed successfully",
        data: {
          booking_id: booking._id,
          booking_number: booking.booking_number,
          payment_status: 'succeeded',
          amount: paymentIntent.amount / 100,
          currency: paymentIntent.currency
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment confirmed",
      data: {
        payment_status: paymentIntent.status,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency
      }
    });
  } catch (error) {
    console.error("Confirm payment error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to confirm payment",
      error: error.message
    });
  }
};

/**
 * Process refund for a booking
 */
export const processRefund = async (req, res) => {
  try {
    const {
      booking_id,
      amount,
      reason = 'requested_by_customer'
    } = req.body;

    if (!booking_id) {
      return res.status(400).json({
        success: false,
        message: "Booking ID is required"
      });
    }

    // Get booking details
    const booking = await FoodBooking.findById(booking_id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    // Check if payment was successful
    if (booking.payment_details.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: "Cannot refund a payment that hasn't succeeded"
      });
    }

    // Calculate refund amount
    const refundAmount = amount || booking.total_amount;
    if (refundAmount > booking.total_amount) {
      return res.status(400).json({
        success: false,
        message: "Refund amount cannot exceed original payment amount"
      });
    }

    // Create refund in Stripe
    const refund = await stripe.refunds.create({
      payment_intent: booking.payment_details.stripe_payment_intent_id,
      amount: Math.round(refundAmount * 100), // Convert to cents
      reason: reason,
      metadata: {
        booking_id: booking_id,
        booking_number: booking.booking_number
      }
    });

    // Update booking
    await FoodBooking.findByIdAndUpdate(booking_id, {
      'payment_details.status': 'refunded',
      'payment_details.refund_amount': refundAmount,
      'payment_details.refund_reason': reason,
      'status': 'refunded',
      'cancelled_at': new Date(),
      'cancelled_by': req.user._id
    });

    return res.status(200).json({
      success: true,
      message: "Refund processed successfully",
      data: {
        refund_id: refund.id,
        amount: refundAmount,
        currency: refund.currency,
        status: refund.status,
        booking_number: booking.booking_number
      }
    });
  } catch (error) {
    console.error("Process refund error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process refund",
      error: error.message
    });
  }
};

/**
 * Create a connected account for a food provider
 */
export const createConnectedAccount = async (req, res) => {
  try {
    const providerId = req.user._id;

    // Check if user is a food provider
    const user = await User.findById(providerId);
    if (user.primary_role !== 'food_provider') {
      return res.status(403).json({
        success: false,
        message: "Only food providers can create connected accounts"
      });
    }

    // Check if provider already has a Stripe account
    const provider = await FoodProvider.findOne({ user_id: providerId });
    if (provider && provider.stripe_account_id) {
      return res.status(400).json({
        success: false,
        message: "Provider already has a connected Stripe account"
      });
    }

    // Create connected account in Stripe
    const account = await stripe.accounts.create({
      type: 'express',
      country: 'US', // Change based on your requirements
      email: user.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true }
      },
      business_type: 'individual',
      metadata: {
        provider_id: providerId.toString(),
        business_name: provider?.business_name || user.name
      }
    });

    // Update provider with Stripe account ID
    await FoodProvider.findOneAndUpdate(
      { user_id: providerId },
      { 
        stripe_account_id: account.id,
        stripe_onboarding_complete: false
      }
    );

    // Create account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${process.env.FRONTEND_URL}/provider/stripe/refresh`,
      return_url: `${process.env.FRONTEND_URL}/provider/stripe/return`,
      type: 'account_onboarding'
    });

    return res.status(200).json({
      success: true,
      message: "Connected account created successfully",
      data: {
        account_id: account.id,
        onboarding_url: accountLink.url
      }
    });
  } catch (error) {
    console.error("Create connected account error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create connected account",
      error: error.message
    });
  }
};

/**
 * Get Stripe dashboard link for connected account
 */
export const getStripeDashboardLink = async (req, res) => {
  try {
    const providerId = req.user._id;

    // Get provider's Stripe account
    const provider = await FoodProvider.findOne({ user_id: providerId });
    if (!provider || !provider.stripe_account_id) {
      return res.status(404).json({
        success: false,
        message: "No connected Stripe account found"
      });
    }

    // Create login link
    const loginLink = await stripe.accounts.createLoginLink(provider.stripe_account_id);

    return res.status(200).json({
      success: true,
      data: {
        url: loginLink.url
      }
    });
  } catch (error) {
    console.error("Get dashboard link error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get dashboard link",
      error: error.message
    });
  }
};

/**
 * Webhook handler for Stripe events
 */
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      // Update booking status
      if (paymentIntent.metadata.booking_id) {
        await FoodBooking.findByIdAndUpdate(
          paymentIntent.metadata.booking_id,
          {
            'payment_details.status': 'succeeded',
            'payment_details.processed_at': new Date(),
            'status': 'confirmed'
          }
        );
      }
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      // Update booking status
      if (failedPayment.metadata.booking_id) {
        await FoodBooking.findByIdAndUpdate(
          failedPayment.metadata.booking_id,
          {
            'payment_details.status': 'failed',
            'status': 'cancelled'
          }
        );
      }
      break;

    case 'account.updated':
      const account = event.data.object;
      // Update provider's onboarding status
      if (account.charges_enabled && account.payouts_enabled) {
        await FoodProvider.findOneAndUpdate(
          { stripe_account_id: account.id },
          { stripe_onboarding_complete: true }
        );
      }
      break;

    case 'charge.refunded':
      const charge = event.data.object;
      // Handle refund completion
      console.log('Refund completed:', charge.id);
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.status(200).json({ received: true });
};

/**
 * Get payment history for a user
 */
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { role = 'customer', page = 1, limit = 20 } = req.query;

    let query = {};
    if (role === 'customer') {
      query.customer_id = userId;
    } else if (role === 'provider') {
      const provider = await FoodProvider.findOne({ user_id: userId });
      if (!provider) {
        return res.status(404).json({
          success: false,
          message: "Provider profile not found"
        });
      }
      query.provider_id = provider._id;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const bookings = await FoodBooking.find(query)
      .select('booking_number total_amount payment_details status created_at')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodBooking.countDocuments(query);

    return res.status(200).json({
      success: true,
      data: {
        payments: bookings.map(booking => ({
          booking_number: booking.booking_number,
          amount: booking.total_amount,
          currency: booking.payment_details?.currency || 'usd',
          status: booking.payment_details?.status || 'pending',
          booking_status: booking.status,
          date: booking.created_at
        })),
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error("Get payment history error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get payment history",
      error: error.message
    });
  }
};

export default {
  createPaymentIntent,
  confirmPayment,
  processRefund,
  createConnectedAccount,
  getStripeDashboardLink,
  handleStripeWebhook,
  getPaymentHistory
};