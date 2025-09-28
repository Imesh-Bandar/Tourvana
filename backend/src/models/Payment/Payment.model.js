import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  // Payment Identification
  stripe_payment_intent_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  stripe_charge_id: {
    type: String,
    index: true
  },
  
  // User and Booking Information
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  booking_type: {
    type: String,
    enum: ["food_order", "hotel_booking", "event_booking", "tour_guide_booking"],
    required: true,
    index: true
  },
  booking_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  
  // Payment Details
  amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  currency: {
    type: String,
    required: true,
    default: "usd",
    uppercase: true
  },
  
  // Payment Status
  status: {
    type: String,
    enum: ["pending", "processing", "succeeded", "failed", "canceled", "refunded", "partially_refunded"],
    default: "pending",
    index: true
  },
  payment_method: {
    type: String,
    enum: ["card", "bank_transfer", "wallet", "cash"],
    required: true
  },
  
  // Payment Method Details (for cards)
  payment_method_details: {
    card: {
      brand: String, // visa, mastercard, amex, etc.
      last4: String,
      exp_month: Number,
      exp_year: Number,
      funding: String // credit, debit, prepaid
    },
    billing_address: {
      line1: String,
      line2: String,
      city: String,
      state: String,
      postal_code: String,
      country: String
    }
  },
  
  // Transaction Details
  fees: {
    stripe_fee: {
      type: mongoose.Schema.Types.Decimal128,
      get: (v) => v ? parseFloat(v.toString()) : 0,
      set: (v) => v ? parseFloat(v).toFixed(2) : 0
    },
    application_fee: {
      type: mongoose.Schema.Types.Decimal128,
      get: (v) => v ? parseFloat(v.toString()) : 0,
      set: (v) => v ? parseFloat(v).toFixed(2) : 0
    }
  },
  net_amount: {
    type: mongoose.Schema.Types.Decimal128,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  
  // Refund Information
  refund_amount: {
    type: mongoose.Schema.Types.Decimal128,
    default: 0,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  refund_reason: String,
  refund_date: Date,
  
  // Metadata
  description: String,
  metadata: {
    type: Map,
    of: String
  },
  
  // Timestamps
  payment_date: {
    type: Date,
    default: Date.now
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
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Enable toJSON getters (so Decimal128 converts nicely)
paymentSchema.set("toJSON", { getters: true });
paymentSchema.set("toObject", { getters: true });

// Indexes for better query performance
paymentSchema.index({ user_id: 1, status: 1 });
paymentSchema.index({ booking_type: 1, booking_id: 1 });
paymentSchema.index({ created_at: -1 });

// Virtual for booking reference
paymentSchema.virtual('booking', {
  refPath: 'booking_type',
  localField: 'booking_id',
  foreignField: '_id',
  justOne: true
});

// Method to calculate net amount after fees
paymentSchema.methods.calculateNetAmount = function() {
  const stripeFee = this.fees.stripe_fee || 0;
  const appFee = this.fees.application_fee || 0;
  this.net_amount = this.amount - stripeFee - appFee;
  return this.net_amount;
};

// Static method to get payment statistics
paymentSchema.statics.getPaymentStats = async function(startDate, endDate) {
  const stats = await this.aggregate([
    {
      $match: {
        created_at: { $gte: startDate, $lte: endDate },
        status: "succeeded"
      }
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: { $toDouble: "$amount" } },
        totalTransactions: { $sum: 1 },
        avgTransactionAmount: { $avg: { $toDouble: "$amount" } }
      }
    }
  ]);
  
  return stats[0] || { totalAmount: 0, totalTransactions: 0, avgTransactionAmount: 0 };
};

const Payment = mongoose.model("payments", paymentSchema);

export default Payment;