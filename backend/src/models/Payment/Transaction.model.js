import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  payment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    required: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  transaction_type: {
    type: String,
    enum: ['payment', 'refund', 'partial_refund', 'chargeback'],
    required: true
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
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  stripe_transaction_id: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  gateway_response: {
    type: mongoose.Schema.Types.Mixed
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Enable toJSON getters
transactionSchema.set('toJSON', { getters: true });
transactionSchema.set('toObject', { getters: true });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;