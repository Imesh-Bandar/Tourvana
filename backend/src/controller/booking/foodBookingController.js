import Stripe from 'stripe';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import User from '../../models/Auth/User.Model.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Create a Stripe PaymentIntent and a Booking document
 */
export const createFoodBooking = async (req, res) => {
  try {
    const { items, provider_id, scheduled_time } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items provided' });
    }

    // Fetch menu items and calculate total
    const menuItems = await FoodMenu.find({ _id: { $in: items.map(i => i.menu_item) }, provider_id });
    if (menuItems.length !== items.length) {
      return res.status(400).json({ success: false, message: 'Invalid menu items' });
    }

    let subtotal = 0;
    items.forEach(orderItem => {
      const menuItem = menuItems.find(m => m._id.equals(orderItem.menu_item));
      subtotal += parseFloat(menuItem.price) * orderItem.quantity;
    });

    const tax = subtotal * 0.1; // 10% tax (example)
    const total_amount = subtotal + tax;

    // Create payment intent in cents
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total_amount * 100),
      currency: 'usd',
      metadata: {
        provider_id,
        customer_id: req.user.id,
        type: 'food_booking'
      }
    });

    const booking = await FoodBooking.create({
      customer_id: req.user.id,
      provider_id,
      items,
      subtotal,
      tax,
      total_amount,
      payment_intent_id: paymentIntent.id,
      scheduled_time
    });

    return res.status(201).json({ success: true, booking, clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('createFoodBooking error', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Webhook to update booking payment status
 */
export const stripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Stripe webhook signature verification failed.', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const intent = event.data.object;
      await FoodBooking.findOneAndUpdate({ payment_intent_id: intent.id }, { payment_status: 'paid', status: 'confirmed' });
      break;
    }
    case 'payment_intent.payment_failed': {
      const intent = event.data.object;
      await FoodBooking.findOneAndUpdate({ payment_intent_id: intent.id }, { payment_status: 'failed', status: 'cancelled' });
      break;
    }
    default:
      break;
  }
  res.json({ received: true });
};

/**
 * Get bookings for a provider (provider dashboard)
 */
export const getBookingsForProvider = async (req, res) => {
  try {
    const { provider_id } = req.params;
    const bookings = await FoodBooking.find({ provider_id }).populate('customer_id', 'name email').populate('items.menu_item');
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};