import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  booking_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodBooking',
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
    get: v => parseFloat(v.toString()),
    set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
  },
  currency: {
    type: String,
    default: 'usd',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'canceled', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  metadata: {
    type: Map,
    of: String
  },
  refund_amount: {
    type: mongoose.Schema.Types.Decimal128,
    default: 0,
    get: v => parseFloat(v.toString()),
    set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
  },
  refund_reason: {
    type: String
  },
  refunded_at: {
    type: Date
  }
}, {
  timestamps: true
});

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;