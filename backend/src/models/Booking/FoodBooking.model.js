import mongoose from "mongoose";

const foodBookingSchema = new mongoose.Schema({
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
  food_items: [{
    item_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'food_items',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      get: v => parseFloat(v.toString()),
      set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
    }
  }],
  total_amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: v => parseFloat(v.toString()),
    set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
  },
  delivery_address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postal_code: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  delivery_instructions: {
    type: String,
    maxlength: 500
  },
  preferred_delivery_time: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending'
  },
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  special_requests: {
    type: String,
    maxlength: 1000
  },
  estimated_delivery_time: {
    type: Date
  },
  actual_delivery_time: {
    type: Date
  },
  cancellation_reason: {
    type: String
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelled_at: {
    type: Date
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: 1000
  }
}, {
  timestamps: true
});

const FoodBooking = mongoose.model('FoodBooking', foodBookingSchema);

export default FoodBooking;