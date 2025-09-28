import mongoose from "mongoose";

const bookingItemSchema = new mongoose.Schema({
  item_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'food_items',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  special_instructions: String
}, { _id: false });

const deliveryLocationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    default: 'Point'
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: {
      type: String,
      required: true
    }
  }
}, { _id: false });

const paymentDetailsSchema = new mongoose.Schema({
  stripe_payment_intent_id: {
    type: String,
    required: true
  },
  stripe_charge_id: String,
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'usd'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'succeeded', 'failed', 'refunded', 'cancelled'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['card', 'wallet', 'bank_transfer'],
    default: 'card'
  },
  refund_amount: {
    type: Number,
    default: 0
  },
  refund_reason: String,
  processed_at: Date
}, { _id: false });

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  note: String,
  updated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { _id: false });

const foodBookingSchema = new mongoose.Schema({
  booking_number: {
    type: String,
    unique: true,
    required: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodProvider',
    required: true,
    index: true
  },
  items: {
    type: [bookingItemSchema],
    required: true,
    validate: [arr => arr.length > 0, 'At least one item is required']
  },
  delivery_location: {
    type: deliveryLocationSchema,
    required: true
  },
  delivery_type: {
    type: String,
    enum: ['delivery', 'pickup'],
    default: 'delivery'
  },
  scheduled_time: {
    type: Date,
    required: true
  },
  estimated_delivery_time: Date,
  actual_delivery_time: Date,
  subtotal: {
    type: Number,
    required: true
  },
  delivery_fee: {
    type: Number,
    default: 0
  },
  tax_amount: {
    type: Number,
    default: 0
  },
  discount_amount: {
    type: Number,
    default: 0
  },
  tip_amount: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    required: true
  },
  payment_details: paymentDetailsSchema,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
    index: true
  },
  status_history: [statusHistorySchema],
  cancellation_reason: String,
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelled_at: Date,
  customer_notes: String,
  provider_notes: String,
  delivery_person: {
    name: String,
    phone: String,
    vehicle_number: String
  },
  rating: {
    food_quality: {
      type: Number,
      min: 1,
      max: 5
    },
    delivery_service: {
      type: Number,
      min: 1,
      max: 5
    },
    overall: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    reviewed_at: Date
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Generate unique booking number
foodBookingSchema.pre('save', async function(next) {
  if (!this.booking_number) {
    const date = new Date();
    const year = date.getFullYear().toString().substr(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.booking_number = `FB${year}${month}${day}${random}`;
  }
  
  // Update status history
  if (this.isModified('status')) {
    this.status_history.push({
      status: this.status,
      timestamp: new Date()
    });
  }
  
  this.updated_at = Date.now();
  next();
});

// Index for efficient queries
foodBookingSchema.index({ 'created_at': -1, 'status': 1 });
foodBookingSchema.index({ 'customer_id': 1, 'created_at': -1 });
foodBookingSchema.index({ 'provider_id': 1, 'status': 1, 'created_at': -1 });
foodBookingSchema.index({ 'booking_number': 1 });
foodBookingSchema.index({ 'payment_details.stripe_payment_intent_id': 1 });

const FoodBooking = mongoose.model('FoodBooking', foodBookingSchema);

export default FoodBooking;