import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stripe_payment_intent_id: {
    type: String,
    required: true,
    unique: true
  },
  amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  currency: {
    type: String,
    required: true,
    default: 'usd'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['card', 'bank_transfer', 'wallet', 'other'],
    default: 'card'
  },
  description: {
    type: String,
    required: true
  },
  metadata: {
    booking_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    },
    order_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'food_orders'
    },
    event_booking_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EventBooking'
    },
    room_booking_id: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  failure_reason: {
    type: String
  },
  refund_amount: {
    type: mongoose.Schema.Types.Decimal128,
    get: (v) => v ? parseFloat(v.toString()) : 0,
    set: (v) => v ? parseFloat(v).toFixed(2) : 0
  },
  refund_reason: {
    type: String
  },
  refunded_at: {
    type: Date
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Enable toJSON getters
paymentSchema.set('toJSON', { getters: true });
paymentSchema.set('toObject', { getters: true });

// Update the updated_at field before saving
paymentSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;