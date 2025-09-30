import mongoose from 'mongoose';

const FoodBookingSchema = new mongoose.Schema({
  // Booking identification
  booking_id: {
    type: String,
    unique: true,
    required: true
  },
  
  // User relationships
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  food_provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Order details
  items: [{
    menu_item_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'food_items',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price_per_item: {
      type: Number,
      required: true
    },
    subtotal: {
      type: Number,
      required: true
    }
  }],
  
  // Delivery details
  delivery_address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    postal_code: { type: String, required: true },
    additional_notes: { type: String, default: '' }
  },
  
  delivery_date: {
    type: Date,
    required: true
  },
  delivery_time: {
    type: String,
    required: true
  },
  
  // Contact information
  contact_name: {
    type: String,
    required: true
  },
  contact_email: {
    type: String,
    required: true
  },
  contact_phone: {
    type: String,
    required: true
  },
  
  // Pricing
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
  total_amount: {
    type: Number,
    required: true
  },
  
  // Order status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
    default: 'pending'
  },
  
  // Special requirements
  special_requests: {
    type: String,
    default: ''
  },
  dietary_restrictions: {
    type: [String],
    default: []
  },
  
  // Provider response
  provider_response: {
    type: String,
    default: ''
  },
  estimated_preparation_time: {
    type: Number, // in minutes
    default: 30
  },
  
  // Timestamps
  confirmed_at: Date,
  prepared_at: Date,
  delivered_at: Date,
  cancelled_at: Date,
  cancellation_reason: String,
  
  // Payment details
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online'],
    default: 'cash'
  },
  
  // Rating and review
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: String,
  review_date: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
FoodBookingSchema.index({ tourist_id: 1, createdAt: -1 });
FoodBookingSchema.index({ food_provider_id: 1, createdAt: -1 });
FoodBookingSchema.index({ booking_id: 1 });
FoodBookingSchema.index({ status: 1, delivery_date: 1 });

// Generate unique booking ID
FoodBookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.models.FoodBooking.countDocuments();
    this.booking_id = `FB${Date.now()}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Virtual for tourist details
FoodBookingSchema.virtual('tourist', {
  ref: 'User',
  localField: 'tourist_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for food provider details
FoodBookingSchema.virtual('food_provider', {
  ref: 'User',
  localField: 'food_provider_id',
  foreignField: '_id',
  justOne: true
});

// Method to calculate total with tax and delivery
FoodBookingSchema.methods.calculateTotal = function() {
  const subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + this.delivery_fee + tax;
  
  this.subtotal = subtotal;
  this.tax_amount = tax;
  this.total_amount = total;
  
  return total;
};

// Method to check if order can be cancelled
FoodBookingSchema.methods.canBeCancelled = function() {
  return ['pending', 'confirmed'].includes(this.status);
};

const FoodBooking = mongoose.model('FoodBooking', FoodBookingSchema);

export default FoodBooking;