import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  // User who made the payment
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Stripe payment details
  stripe_payment_intent_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  stripe_customer_id: {
    type: String,
    required: true,
    index: true
  },
  stripe_session_id: {
    type: String,
    sparse: true // Optional, only for checkout sessions
  },
  
  // Payment amount and currency
  amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  currency: {
    type: String,
    required: true,
    default: 'USD',
    uppercase: true
  },
  
  // Payment status
  status: {
    type: String,
    enum: [
      'pending',
      'processing',
      'succeeded',
      'failed',
      'canceled',
      'refunded',
      'partial_refund'
    ],
    default: 'pending',
    required: true,
    index: true
  },
  
  // Payment method details
  payment_method: {
    type: {
      type: String,
      enum: ['card', 'bank_transfer', 'cash', 'digital_wallet', 'other'],
      required: true
    },
    brand: String, // For cards: visa, mastercard, etc.
    last4: String, // Last 4 digits of card
    wallet_type: String // For digital wallets: apple_pay, google_pay, etc.
  },
  
  // Booking reference
  booking_type: {
    type: String,
    enum: [
      'tour_guide',
      'hotel_room',
      'food_order',
      'food_package',
      'event',
      'event_booking',
      'other'
    ],
    required: true,
    index: true
  },
  booking_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true,
    refPath: 'booking_model' // Dynamic reference based on booking_type
  },
  booking_model: {
    type: String,
    required: true,
    enum: [
      'Booking',
      'food_orders',
      'EventBooking',
      'HotelBooking',
      'TourGuideBooking'
    ]
  },
  
  // Provider details (who receives the payment)
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  provider_type: {
    type: String,
    enum: ['tour_guide', 'hotel_manager', 'food_provider', 'event_manager']
  },
  
  // Transaction fees and net amount
  processing_fee: {
    type: mongoose.Schema.Types.Decimal128,
    default: 0,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  platform_fee: {
    type: mongoose.Schema.Types.Decimal128,
    default: 0,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  net_amount: {
    type: mongoose.Schema.Types.Decimal128,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  
  // Refund information
  refund: {
    is_refunded: {
      type: Boolean,
      default: false
    },
    refund_id: String,
    refunded_amount: {
      type: mongoose.Schema.Types.Decimal128,
      get: (v) => v ? parseFloat(v.toString()) : 0,
      set: (v) => parseFloat(v).toFixed(2)
    },
    refund_reason: String,
    refunded_at: Date
  },
  
  // Additional metadata
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  
  // Receipt and invoice
  receipt_url: String,
  invoice_id: String,
  invoice_pdf: String,
  
  // Location where payment was made
  payment_location: {
    ip_address: String,
    country: String,
    city: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  // Transaction description
  description: {
    type: String,
    maxlength: 500
  },
  
  // Error information (if payment failed)
  error: {
    code: String,
    message: String,
    occurred_at: Date
  },
  
  // Timestamps
  created_at: {
    type: Date,
    default: Date.now,
    required: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  },
  completed_at: Date,
  
  // Payout information (for providers)
  payout: {
    status: {
      type: String,
      enum: ['pending', 'processing', 'paid', 'failed'],
      default: 'pending'
    },
    payout_id: String,
    paid_at: Date,
    bank_account: {
      last4: String,
      bank_name: String
    }
  },
  
  // Security and compliance
  risk_score: Number,
  risk_level: {
    type: String,
    enum: ['low', 'medium', 'high']
  },
  verification_status: {
    type: String,
    enum: ['verified', 'pending', 'failed']
  }
}, {
  timestamps: true,
  toJSON: { getters: true },
  toObject: { getters: true }
});

// Indexes for better query performance
paymentSchema.index({ user_id: 1, created_at: -1 });
paymentSchema.index({ provider_id: 1, created_at: -1 });
paymentSchema.index({ booking_type: 1, booking_id: 1 });
paymentSchema.index({ status: 1, created_at: -1 });
paymentSchema.index({ 'refund.is_refunded': 1 });

// Pre-save hook to calculate net amount
paymentSchema.pre('save', function(next) {
  if (this.isModified('amount') || this.isModified('processing_fee') || this.isModified('platform_fee')) {
    const amount = parseFloat(this.amount);
    const processingFee = parseFloat(this.processing_fee || 0);
    const platformFee = parseFloat(this.platform_fee || 0);
    this.net_amount = (amount - processingFee - platformFee).toFixed(2);
  }
  
  if (this.isModified('status') && this.status === 'succeeded' && !this.completed_at) {
    this.completed_at = new Date();
  }
  
  this.updated_at = new Date();
  next();
});

// Virtual for formatted amount
paymentSchema.virtual('formatted_amount').get(function() {
  const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    LKR: 'Rs.',
    INR: '₹'
  };
  const symbol = currencySymbols[this.currency] || this.currency;
  return `${symbol}${parseFloat(this.amount).toFixed(2)}`;
});

// Method to process refund
paymentSchema.methods.processRefund = async function(amount = null, reason = '') {
  const refundAmount = amount || this.amount;
  
  this.refund = {
    is_refunded: true,
    refunded_amount: refundAmount,
    refund_reason: reason,
    refunded_at: new Date()
  };
  
  if (parseFloat(refundAmount) < parseFloat(this.amount)) {
    this.status = 'partial_refund';
  } else {
    this.status = 'refunded';
  }
  
  return this.save();
};

// Method to update payout status
paymentSchema.methods.updatePayoutStatus = async function(status, payoutId = null) {
  this.payout.status = status;
  if (payoutId) {
    this.payout.payout_id = payoutId;
  }
  if (status === 'paid') {
    this.payout.paid_at = new Date();
  }
  
  return this.save();
};

// Static method to get payment statistics
paymentSchema.statics.getStatistics = async function(userId, startDate, endDate) {
  const match = {
    user_id: userId,
    status: 'succeeded'
  };
  
  if (startDate && endDate) {
    match.created_at = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }
  
  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total_amount: { $sum: { $toDouble: '$amount' } },
        total_payments: { $sum: 1 },
        average_amount: { $avg: { $toDouble: '$amount' } },
        by_type: {
          $push: {
            type: '$booking_type',
            amount: { $toDouble: '$amount' }
          }
        }
      }
    }
  ]);
  
  if (stats.length > 0) {
    // Group by booking type
    const byType = {};
    stats[0].by_type.forEach(item => {
      if (!byType[item.type]) {
        byType[item.type] = { count: 0, total: 0 };
      }
      byType[item.type].count++;
      byType[item.type].total += item.amount;
    });
    
    return {
      total_amount: stats[0].total_amount,
      total_payments: stats[0].total_payments,
      average_amount: stats[0].average_amount,
      by_type: byType
    };
  }
  
  return {
    total_amount: 0,
    total_payments: 0,
    average_amount: 0,
    by_type: {}
  };
};

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;