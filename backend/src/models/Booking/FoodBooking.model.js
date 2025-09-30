import mongoose from 'mongoose';

/**
 * Food Booking Model
 * Handles bookings for food items, meals, and catering services
 */
const foodBookingSchema = new mongoose.Schema({
  // References
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tourist ID is required']
  },
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Provider ID is required']
  },
  
  // Food items ordered
  items: [{
    menu_item_id: {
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
    special_instructions: {
      type: String,
      default: ''
    }
  }],
  
  // Package (if applicable)
  package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodPackage'
  },
  
  // Booking details
  booking_date: {
    type: Date,
    required: [true, 'Booking date is required']
  },
  delivery_time: {
    type: String,
    required: [true, 'Delivery/pickup time is required']
  },
  service_type: {
    type: String,
    enum: ['delivery', 'pickup', 'catering', 'dine-in'],
    required: [true, 'Service type is required']
  },
  
  // Delivery/Location details
  delivery_address: {
    street: String,
    city: String,
    state: String,
    postal_code: String,
    country: String,
    full_address: String
  },
  location_notes: {
    type: String,
    default: ''
  },
  
  // Contact information
  contact_name: {
    type: String,
    required: [true, 'Contact name is required']
  },
  contact_email: {
    type: String,
    required: [true, 'Contact email is required']
  },
  contact_phone: {
    type: String,
    required: [true, 'Contact phone is required']
  },
  
  // Dietary requirements
  dietary_restrictions: {
    type: [String],
    default: []
  },
  allergies: {
    type: [String],
    default: []
  },
  
  // Special requests
  special_requests: {
    type: String,
    default: ''
  },
  
  // Pricing
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  delivery_fee: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  
  // Provider response
  provider_response: {
    type: String,
    default: ''
  },
  response_date: {
    type: Date
  },
  estimated_preparation_time: {
    type: Number, // in minutes
    default: 0
  },
  
  // Payment
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'wallet'],
    default: 'cash'
  },
  
  // Rating and review (after completion)
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    default: ''
  },
  review_date: {
    type: Date
  },
  
  // Tracking
  order_number: {
    type: String,
    unique: true
  },
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
foodBookingSchema.index({ tourist_id: 1, createdAt: -1 });
foodBookingSchema.index({ provider_id: 1, createdAt: -1 });
foodBookingSchema.index({ status: 1 });
foodBookingSchema.index({ booking_date: 1 });
foodBookingSchema.index({ order_number: 1 });

// Generate unique order number
foodBookingSchema.pre('save', async function(next) {
  if (this.isNew && !this.order_number) {
    const count = await mongoose.models.FoodBooking.countDocuments();
    this.order_number = `FO${Date.now()}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Virtual for order reference
foodBookingSchema.virtual('order_reference').get(function() {
  return this.order_number || `FO${this._id.toString().slice(-8).toUpperCase()}`;
});

// Method to calculate total
foodBookingSchema.methods.calculateTotal = function() {
  this.total_amount = this.subtotal + this.delivery_fee + this.tax - this.discount;
  return this.total_amount;
};

// Method to check if can be cancelled
foodBookingSchema.methods.canBeCancelled = function() {
  return ['pending', 'confirmed'].includes(this.status) && 
         new Date(this.booking_date) > new Date();
};

const FoodBooking = mongoose.model('FoodBooking', foodBookingSchema);

export default FoodBooking;