import PaymentService from '../../services/payment.service.js';
import Payment from '../../models/Payment/Payment.Model.js';
import User from '../../models/Auth/User.Model.js';
import FoodOrder from '../../models/Food/FoodOrder.Model.js';
import Booking from '../../models/Booking/Booking.model.js';
import EventBooking from '../../models/EventBookings/EventBooking.js';

class PaymentController {
  /**
   * Create a payment intent for a booking
   */
  async createPaymentIntent(req, res) {
    try {
      const { amount, booking_type, booking_id, metadata } = req.body;
      const userId = req.user.id;

      // Validate amount
      if (!amount || amount <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid payment amount'
        });
      }

      // Get user and check for Stripe customer
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Create Stripe customer if doesn't exist
      let stripeCustomerId = user.payment_info?.stripe_customer_id;
      if (!stripeCustomerId) {
        const customer = await PaymentService.createCustomer(user);
        stripeCustomerId = customer.id;
        
        // Update user with Stripe customer ID
        user.payment_info = user.payment_info || {};
        user.payment_info.stripe_customer_id = stripeCustomerId;
        await user.save();
      }

      // Create payment intent
      const paymentIntent = await PaymentService.createPaymentIntent(
        amount,
        stripeCustomerId,
        {
          booking_type,
          booking_id,
          user_id: userId,
          ...metadata
        }
      );

      // Save payment record
      const payment = await PaymentService.savePaymentRecord({
        userId,
        paymentIntentId: paymentIntent.id,
        customerId: stripeCustomerId,
        amount,
        currency: paymentIntent.currency,
        status: 'pending',
        paymentMethod: 'card',
        bookingType: booking_type,
        bookingId: booking_id,
        metadata
      });

      res.status(200).json({
        success: true,
        data: {
          payment_intent_id: paymentIntent.id,
          client_secret: paymentIntent.client_secret,
          payment_id: payment._id,
          amount: amount,
          currency: paymentIntent.currency
        }
      });
    } catch (error) {
      console.error('Create payment intent error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create payment intent'
      });
    }
  }

  /**
   * Create a checkout session for complex payments
   */
  async createCheckoutSession(req, res) {
    try {
      const { items, booking_type, booking_id, success_url, cancel_url } = req.body;
      const userId = req.user.id;

      if (!items || items.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No items provided for checkout'
        });
      }

      // Get user and Stripe customer ID
      const user = await User.findById(userId);
      let stripeCustomerId = user.payment_info?.stripe_customer_id;
      
      if (!stripeCustomerId) {
        const customer = await PaymentService.createCustomer(user);
        stripeCustomerId = customer.id;
        
        user.payment_info = user.payment_info || {};
        user.payment_info.stripe_customer_id = stripeCustomerId;
        await user.save();
      }

      // Create checkout session
      const session = await PaymentService.createCheckoutSession(
        items,
        stripeCustomerId,
        {
          booking_type,
          booking_id,
          user_id: userId
        }
      );

      // Calculate total amount
      const totalAmount = items.reduce((sum, item) => 
        sum + (item.price * (item.quantity || 1)), 0
      );

      // Save initial payment record
      const payment = await PaymentService.savePaymentRecord({
        userId,
        paymentIntentId: session.payment_intent || session.id,
        customerId: stripeCustomerId,
        amount: totalAmount,
        currency: 'usd',
        status: 'pending',
        paymentMethod: 'card',
        bookingType: booking_type,
        bookingId: booking_id,
        metadata: { session_id: session.id }
      });

      res.status(200).json({
        success: true,
        data: {
          session_id: session.id,
          checkout_url: session.url,
          payment_id: payment._id
        }
      });
    } catch (error) {
      console.error('Create checkout session error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create checkout session'
      });
    }
  }

  /**
   * Confirm payment after client-side completion
   */
  async confirmPayment(req, res) {
    try {
      const { payment_intent_id, payment_method_id } = req.body;

      if (!payment_intent_id) {
        return res.status(400).json({
          success: false,
          error: 'Payment intent ID is required'
        });
      }

      // Get payment intent status
      const paymentIntent = await PaymentService.getPaymentIntent(payment_intent_id);

      // Update payment record
      const payment = await Payment.findOne({ 
        stripe_payment_intent_id: payment_intent_id 
      });

      if (!payment) {
        return res.status(404).json({
          success: false,
          error: 'Payment record not found'
        });
      }

      // Update payment status
      payment.status = paymentIntent.status === 'succeeded' ? 'succeeded' : 'failed';
      if (paymentIntent.payment_method) {
        payment.payment_method = {
          type: 'card',
          brand: paymentIntent.payment_method_details?.card?.brand,
          last4: paymentIntent.payment_method_details?.card?.last4
        };
      }
      await payment.save();

      // Update booking status if payment succeeded
      if (payment.status === 'succeeded') {
        await this.updateBookingPaymentStatus(
          payment.booking_type,
          payment.booking_id,
          'completed',
          payment._id
        );
      }

      res.status(200).json({
        success: true,
        data: {
          payment_status: payment.status,
          payment_id: payment._id,
          booking_type: payment.booking_type,
          booking_id: payment.booking_id
        }
      });
    } catch (error) {
      console.error('Confirm payment error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to confirm payment'
      });
    }
  }

  /**
   * Process refund for a payment
   */
  async processRefund(req, res) {
    try {
      const { payment_id, amount, reason } = req.body;
      const userId = req.user.id;

      // Get payment record
      const payment = await Payment.findById(payment_id);
      if (!payment) {
        return res.status(404).json({
          success: false,
          error: 'Payment not found'
        });
      }

      // Verify user owns this payment or is admin
      if (payment.user_id.toString() !== userId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Unauthorized to refund this payment'
        });
      }

      // Process refund through Stripe
      const refund = await PaymentService.processRefund(
        payment.stripe_payment_intent_id,
        amount,
        reason
      );

      // Update payment record
      await payment.processRefund(amount || payment.amount, reason);

      // Update booking status
      await this.updateBookingPaymentStatus(
        payment.booking_type,
        payment.booking_id,
        'refunded',
        payment._id
      );

      res.status(200).json({
        success: true,
        message: 'Refund processed successfully',
        data: {
          refund_id: refund.id,
          refunded_amount: refund.amount / 100,
          status: refund.status,
          payment_id: payment._id
        }
      });
    } catch (error) {
      console.error('Process refund error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to process refund'
      });
    }
  }

  /**
   * Get payment history for user
   */
  async getPaymentHistory(req, res) {
    try {
      const userId = req.user.id;
      const { status, booking_type, start_date, end_date, limit } = req.query;

      const filters = {};
      if (status) filters.status = status;
      if (booking_type) filters.bookingType = booking_type;
      if (start_date) filters.startDate = start_date;
      if (end_date) filters.endDate = end_date;
      if (limit) filters.limit = parseInt(limit);

      const payments = await PaymentService.getUserPaymentHistory(userId, filters);

      res.status(200).json({
        success: true,
        count: payments.length,
        data: payments
      });
    } catch (error) {
      console.error('Get payment history error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch payment history'
      });
    }
  }

  /**
   * Get payment details
   */
  async getPaymentDetails(req, res) {
    try {
      const { payment_id } = req.params;
      const userId = req.user.id;

      const payment = await Payment.findById(payment_id)
        .populate('user_id', 'name email')
        .populate('provider_id', 'name email');

      if (!payment) {
        return res.status(404).json({
          success: false,
          error: 'Payment not found'
        });
      }

      // Check authorization
      if (payment.user_id._id.toString() !== userId && 
          payment.provider_id?._id.toString() !== userId &&
          req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Unauthorized to view this payment'
        });
      }

      res.status(200).json({
        success: true,
        data: payment
      });
    } catch (error) {
      console.error('Get payment details error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch payment details'
      });
    }
  }

  /**
   * Add payment method
   */
  async addPaymentMethod(req, res) {
    try {
      const { payment_method_id } = req.body;
      const userId = req.user.id;

      const user = await User.findById(userId);
      if (!user.payment_info?.stripe_customer_id) {
        const customer = await PaymentService.createCustomer(user);
        user.payment_info = user.payment_info || {};
        user.payment_info.stripe_customer_id = customer.id;
      }

      // Attach payment method to customer
      const paymentMethod = await PaymentService.attachPaymentMethod(
        payment_method_id,
        user.payment_info.stripe_customer_id
      );

      // Save to user's payment methods
      if (!user.payment_info.payment_methods) {
        user.payment_info.payment_methods = [];
      }

      user.payment_info.payment_methods.push({
        id: paymentMethod.id,
        type: 'card',
        brand: paymentMethod.card.brand,
        last4: paymentMethod.card.last4,
        exp_month: paymentMethod.card.exp_month,
        exp_year: paymentMethod.card.exp_year
      });

      await user.save();

      res.status(200).json({
        success: true,
        message: 'Payment method added successfully',
        data: {
          payment_method_id: paymentMethod.id,
          brand: paymentMethod.card.brand,
          last4: paymentMethod.card.last4
        }
      });
    } catch (error) {
      console.error('Add payment method error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to add payment method'
      });
    }
  }

  /**
   * List user's payment methods
   */
  async listPaymentMethods(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId);
      if (!user.payment_info?.stripe_customer_id) {
        return res.status(200).json({
          success: true,
          data: []
        });
      }

      const paymentMethods = await PaymentService.listPaymentMethods(
        user.payment_info.stripe_customer_id
      );

      res.status(200).json({
        success: true,
        count: paymentMethods.length,
        data: paymentMethods.map(pm => ({
          id: pm.id,
          type: pm.type,
          brand: pm.card?.brand,
          last4: pm.card?.last4,
          exp_month: pm.card?.exp_month,
          exp_year: pm.card?.exp_year
        }))
      });
    } catch (error) {
      console.error('List payment methods error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to list payment methods'
      });
    }
  }

  /**
   * Get payment statistics (Admin)
   */
  async getPaymentStatistics(req, res) {
    try {
      const { start_date, end_date, user_id } = req.query;

      // Admin check
      if (req.user.role !== 'admin' && user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Unauthorized'
        });
      }

      const stats = await Payment.getStatistics(
        user_id || req.user.id,
        start_date,
        end_date
      );

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Get payment statistics error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to fetch payment statistics'
      });
    }
  }

  /**
   * Webhook handler for Stripe events
   */
  async handleWebhook(req, res) {
    try {
      const signature = req.headers['stripe-signature'];
      const event = PaymentService.verifyWebhookSignature(
        req.rawBody,
        signature
      );

      // Handle different event types
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSuccess(event.data.object);
          break;
        
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailure(event.data.object);
          break;
        
        case 'charge.refunded':
          await this.handleRefund(event.data.object);
          break;
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      res.status(200).json({ received: true });
    } catch (error) {
      console.error('Webhook error:', error);
      res.status(400).json({
        success: false,
        error: 'Webhook processing failed'
      });
    }
  }

  // Helper methods
  async updateBookingPaymentStatus(bookingType, bookingId, status, paymentId) {
    try {
      let Model;
      switch (bookingType) {
        case 'food_order':
          Model = FoodOrder;
          break;
        case 'event':
        case 'event_booking':
          Model = EventBooking;
          break;
        case 'tour_guide':
        case 'hotel_room':
          Model = Booking;
          break;
        default:
          throw new Error('Invalid booking type');
      }

      await Model.findByIdAndUpdate(bookingId, {
        payment_status: status,
        payment_id: paymentId
      });
    } catch (error) {
      console.error('Update booking payment status error:', error);
    }
  }

  async handlePaymentSuccess(paymentIntent) {
    try {
      const payment = await Payment.findOne({
        stripe_payment_intent_id: paymentIntent.id
      });

      if (payment) {
        payment.status = 'succeeded';
        payment.completed_at = new Date();
        await payment.save();

        await this.updateBookingPaymentStatus(
          payment.booking_type,
          payment.booking_id,
          'completed',
          payment._id
        );
      }
    } catch (error) {
      console.error('Handle payment success error:', error);
    }
  }

  async handlePaymentFailure(paymentIntent) {
    try {
      const payment = await Payment.findOne({
        stripe_payment_intent_id: paymentIntent.id
      });

      if (payment) {
        payment.status = 'failed';
        payment.error = {
          code: paymentIntent.last_payment_error?.code,
          message: paymentIntent.last_payment_error?.message,
          occurred_at: new Date()
        };
        await payment.save();

        await this.updateBookingPaymentStatus(
          payment.booking_type,
          payment.booking_id,
          'failed',
          payment._id
        );
      }
    } catch (error) {
      console.error('Handle payment failure error:', error);
    }
  }

  async handleRefund(charge) {
    try {
      const payment = await Payment.findOne({
        stripe_payment_intent_id: charge.payment_intent
      });

      if (payment) {
        payment.refund.is_refunded = true;
        payment.refund.refunded_amount = charge.amount_refunded / 100;
        payment.refund.refunded_at = new Date();
        payment.status = charge.refunded ? 'refunded' : 'partial_refund';
        await payment.save();
      }
    } catch (error) {
      console.error('Handle refund error:', error);
    }
  }
}

export default new PaymentController();