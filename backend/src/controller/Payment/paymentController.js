import stripe, { 
  convertToStripeAmount, 
  convertFromStripeAmount, 
  validatePaymentAmount,
  calculatePlatformFee,
  createPaymentMetadata,
  WEBHOOK_EVENTS 
} from '../../config/stripe.config.js';
import Payment from '../../models/Payment/Payment.model.js';
import FoodOrder from '../../models/Food/FoodOrder.Model.js';
import EventBooking from '../../models/EventBookings/EventBooking.js';
import RoomBooking from '../../models/Hotel_Manager/room_booking.js';
import User from '../../models/Auth/User.Model.js';

// Create Payment Intent
export const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'usd', booking_type, booking_id, payment_method_types = ['card'] } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!amount || !booking_type || !booking_id) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Amount, booking_type, and booking_id are required'
        }
      });
    }

    // Validate payment amount
    try {
      validatePaymentAmount(amount, currency);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_AMOUNT',
          message: error.message
        }
      });
    }

    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    // Verify booking exists
    let booking;
    switch (booking_type) {
      case 'food_order':
        booking = await FoodOrder.findById(booking_id);
        break;
      case 'event_booking':
        booking = await EventBooking.findById(booking_id);
        break;
      case 'hotel_booking':
        booking = await RoomBooking.findById(booking_id);
        break;
      default:
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_BOOKING_TYPE',
            message: 'Invalid booking type specified. Supported types: food_order, event_booking, hotel_booking'
          }
        });
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'BOOKING_NOT_FOUND',
          message: 'Booking not found'
        }
      });
    }

    // Calculate fees
    const platformFee = calculatePlatformFee(amount, currency);
    const stripeAmount = convertToStripeAmount(amount, currency);

    // Create payment metadata
    const metadata = createPaymentMetadata(booking_type, booking_id, userId, {
      user_email: user.email,
      user_name: user.name
    });

    // Create Stripe Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: stripeAmount,
      currency: currency.toLowerCase(),
      payment_method_types,
      metadata,
      description: `Payment for ${booking_type} - ${booking_id}`,
      receipt_email: user.email,
      automatic_payment_methods: {
        enabled: true
      }
    });

    // Create payment record in database
    const payment = new Payment({
      stripe_payment_intent_id: paymentIntent.id,
      user_id: userId,
      booking_type,
      booking_id,
      amount,
      currency: currency.toUpperCase(),
      status: 'pending',
      payment_method: 'card',
      fees: {
        application_fee: platformFee
      },
      net_amount: amount - platformFee,
      description: `Payment for ${booking_type}`,
      metadata: new Map(Object.entries(metadata))
    });

    await payment.save();

    // Update booking with payment information
    booking.payment_id = payment._id;
    booking.stripe_payment_intent_id = paymentIntent.id;
    booking.payment_status = 'processing';
    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Payment intent created successfully',
      data: {
        payment_intent_id: paymentIntent.id,
        client_secret: paymentIntent.client_secret,
        amount: amount,
        currency: currency.toUpperCase(),
        platform_fee: platformFee,
        net_amount: amount - platformFee,
        payment_id: payment._id
      }
    });

  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PAYMENT_CREATION_FAILED',
        message: 'Failed to create payment intent',
        details: error.message
      }
    });
  }
};

// Confirm Payment
export const confirmPayment = async (req, res) => {
  try {
    const { payment_intent_id } = req.params;
    const userId = req.user.id;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent_id);

    // Find payment record
    const payment = await Payment.findOne({ 
      stripe_payment_intent_id: payment_intent_id,
      user_id: userId 
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PAYMENT_NOT_FOUND',
          message: 'Payment not found'
        }
      });
    }

    // Update payment status based on Stripe status
    let paymentStatus;
    switch (paymentIntent.status) {
      case 'succeeded':
        paymentStatus = 'succeeded';
        break;
      case 'processing':
        paymentStatus = 'processing';
        break;
      case 'canceled':
        paymentStatus = 'canceled';
        break;
      case 'requires_payment_method':
        paymentStatus = 'failed';
        break;
      default:
        paymentStatus = 'pending';
    }

    // Update payment record
    payment.status = paymentStatus;
    if (paymentIntent.charges?.data?.[0]) {
      payment.stripe_charge_id = paymentIntent.charges.data[0].id;
      
      // Extract payment method details
      const charge = paymentIntent.charges.data[0];
      if (charge.payment_method_details?.card) {
        payment.payment_method_details = {
          card: {
            brand: charge.payment_method_details.card.brand,
            last4: charge.payment_method_details.card.last4,
            exp_month: charge.payment_method_details.card.exp_month,
            exp_year: charge.payment_method_details.card.exp_year,
            funding: charge.payment_method_details.card.funding
          }
        };
      }
    }
    await payment.save();

    // Update booking status
    const booking = await getBookingByTypeAndId(payment.booking_type, payment.booking_id);
    if (booking) {
      booking.payment_status = paymentStatus === 'succeeded' ? 'completed' : paymentStatus;
      if (paymentStatus === 'succeeded') {
        booking.status = 'confirmed';
      }
      await booking.save();
    }

    res.json({
      success: true,
      message: 'Payment status updated successfully',
      data: {
        payment_id: payment._id,
        status: paymentStatus,
        amount: payment.amount,
        currency: payment.currency
      }
    });

  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PAYMENT_CONFIRMATION_FAILED',
        message: 'Failed to confirm payment',
        details: error.message
      }
    });
  }
};

// Get Payment Details
export const getPaymentDetails = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const userId = req.user.id;

    const payment = await Payment.findOne({ 
      _id: payment_id,
      user_id: userId 
    }).populate('user_id', 'name email');

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PAYMENT_NOT_FOUND',
          message: 'Payment not found'
        }
      });
    }

    res.json({
      success: true,
      data: payment
    });

  } catch (error) {
    console.error('Error retrieving payment details:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PAYMENT_RETRIEVAL_FAILED',
        message: 'Failed to retrieve payment details',
        details: error.message
      }
    });
  }
};

// Get User Payment History
export const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      page = 1, 
      limit = 10, 
      status, 
      booking_type,
      start_date,
      end_date 
    } = req.query;

    const query = { user_id: userId };

    // Add filters
    if (status) query.status = status;
    if (booking_type) query.booking_type = booking_type;
    if (start_date || end_date) {
      query.created_at = {};
      if (start_date) query.created_at.$gte = new Date(start_date);
      if (end_date) query.created_at.$lte = new Date(end_date);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [payments, totalCount] = await Promise.all([
      Payment.find(query)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('user_id', 'name email'),
      Payment.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      success: true,
      pagination: {
        current_page: parseInt(page),
        total_pages: totalPages,
        total_count: totalCount,
        limit: parseInt(limit),
        has_next: page < totalPages,
        has_previous: page > 1
      },
      data: payments
    });

  } catch (error) {
    console.error('Error retrieving payment history:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PAYMENT_HISTORY_FAILED',
        message: 'Failed to retrieve payment history',
        details: error.message
      }
    });
  }
};

// Refund Payment
export const refundPayment = async (req, res) => {
  try {
    const { payment_id } = req.params;
    const { amount, reason } = req.body;
    const userId = req.user.id;

    const payment = await Payment.findOne({ 
      _id: payment_id,
      user_id: userId 
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'PAYMENT_NOT_FOUND',
          message: 'Payment not found'
        }
      });
    }

    if (payment.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PAYMENT_STATUS',
          message: 'Only successful payments can be refunded'
        }
      });
    }

    // Calculate refund amount
    const refundAmount = amount || payment.amount;
    const stripeRefundAmount = convertToStripeAmount(refundAmount, payment.currency);

    // Create refund in Stripe
    const refund = await stripe.refunds.create({
      payment_intent: payment.stripe_payment_intent_id,
      amount: stripeRefundAmount,
      reason: reason || 'requested_by_customer',
      metadata: {
        payment_id: payment._id.toString(),
        user_id: userId
      }
    });

    // Update payment record
    payment.refund_amount = refundAmount;
    payment.refund_reason = reason;
    payment.refund_date = new Date();
    payment.status = refundAmount >= payment.amount ? 'refunded' : 'partially_refunded';
    await payment.save();

    // Update booking status
    const booking = await getBookingByTypeAndId(payment.booking_type, payment.booking_id);
    if (booking) {
      booking.payment_status = payment.status;
      booking.status = 'cancelled';
      await booking.save();
    }

    res.json({
      success: true,
      message: 'Payment refunded successfully',
      data: {
        refund_id: refund.id,
        amount: refundAmount,
        status: refund.status,
        payment_id: payment._id
      }
    });

  } catch (error) {
    console.error('Error processing refund:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'REFUND_FAILED',
        message: 'Failed to process refund',
        details: error.message
      }
    });
  }
};

// Stripe Webhook Handler
export const handleStripeWebhook = async (req, res) => {
  try {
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
      case WEBHOOK_EVENTS.PAYMENT_INTENT_SUCCEEDED:
        await handlePaymentIntentSucceeded(event.data.object);
        break;
      case WEBHOOK_EVENTS.PAYMENT_INTENT_PAYMENT_FAILED:
        await handlePaymentIntentFailed(event.data.object);
        break;
      case WEBHOOK_EVENTS.PAYMENT_INTENT_CANCELED:
        await handlePaymentIntentCanceled(event.data.object);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });

  } catch (error) {
    console.error('Error handling webhook:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'WEBHOOK_PROCESSING_FAILED',
        message: 'Failed to process webhook',
        details: error.message
      }
    });
  }
};

// Helper function to get booking by type and ID
const getBookingByTypeAndId = async (bookingType, bookingId) => {
  switch (bookingType) {
    case 'food_order':
      return await FoodOrder.findById(bookingId);
    case 'event_booking':
      return await EventBooking.findById(bookingId);
    case 'hotel_booking':
      return await RoomBooking.findById(bookingId);
    default:
      return null;
  }
};

// Webhook event handlers
const handlePaymentIntentSucceeded = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ 
      stripe_payment_intent_id: paymentIntent.id 
    });

    if (payment) {
      payment.status = 'succeeded';
      payment.payment_date = new Date();
      await payment.save();

      // Update booking
      const booking = await getBookingByTypeAndId(payment.booking_type, payment.booking_id);
      if (booking) {
        booking.payment_status = 'completed';
        booking.status = 'confirmed';
        await booking.save();
      }
    }
  } catch (error) {
    console.error('Error handling payment intent succeeded:', error);
  }
};

const handlePaymentIntentFailed = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ 
      stripe_payment_intent_id: paymentIntent.id 
    });

    if (payment) {
      payment.status = 'failed';
      await payment.save();

      // Update booking
      const booking = await getBookingByTypeAndId(payment.booking_type, payment.booking_id);
      if (booking) {
        booking.payment_status = 'failed';
        await booking.save();
      }
    }
  } catch (error) {
    console.error('Error handling payment intent failed:', error);
  }
};

const handlePaymentIntentCanceled = async (paymentIntent) => {
  try {
    const payment = await Payment.findOne({ 
      stripe_payment_intent_id: paymentIntent.id 
    });

    if (payment) {
      payment.status = 'canceled';
      await payment.save();

      // Update booking
      const booking = await getBookingByTypeAndId(payment.booking_type, payment.booking_id);
      if (booking) {
        booking.payment_status = 'failed';
        booking.status = 'cancelled';
        await booking.save();
      }
    }
  } catch (error) {
    console.error('Error handling payment intent canceled:', error);
  }
};