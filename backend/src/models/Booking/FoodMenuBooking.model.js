import mongoose from 'mongoose';

/**
 * Food Menu Item Booking Model
 * Handles bookings for individual food menu items
 */
const foodMenuBookingSchema = new mongoose.Schema({
  // Booking reference
  booking_number: {
    type: String,
    unique: true,
    default: function () {
      return 'FMB' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },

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
    enum: ['delivery', 'pickup', 'dine_in'],
    default: 'delivery'
  },

  // Delivery/Location details
  delivery_address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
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
    default: 0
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
    default: 0
  },

  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'accepted', 'confirmed', 'rejected', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'],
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
    type: String
  },
  
  // Status change timestamps
  accepted_at: {
    type: Date
  },
  confirmed_at: {
    type: Date
  },
  rejected_at: {
    type: Date
  },
  prepared_at: {
    type: Date
  },
  delivered_at: {
    type: Date
  },
  completed_at: {
    type: Date
  },
  cancelled_at: {
    type: Date
  },
  
  // Cancellation details
  cancellation_reason: {
    type: String
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Payment
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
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

  // Additional tracking
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Indexes
foodMenuBookingSchema.index({ tourist_id: 1 });
foodMenuBookingSchema.index({ provider_id: 1 });
foodMenuBookingSchema.index({ booking_number: 1 });
foodMenuBookingSchema.index({ booking_date: 1 });
foodMenuBookingSchema.index({ status: 1 });
foodMenuBookingSchema.index({ createdAt: -1 });

// Method to check if booking can be cancelled
foodMenuBookingSchema.methods.canBeCancelled = function () {
  return ['pending', 'accepted', 'confirmed'].includes(this.status);
};

// Calculate total amount
foodMenuBookingSchema.methods.calculateTotal = function () {
  this.total_amount = this.subtotal + this.delivery_fee + this.tax - this.discount;
  return this.total_amount;
};

// Use the singleton pattern to prevent model overwriting
let FoodMenuBooking;
try {
  FoodMenuBooking = mongoose.model('FoodMenuBooking');
} catch (e) {
  FoodMenuBooking = mongoose.model('FoodMenuBooking', foodMenuBookingSchema);
}

export default FoodMenuBooking;
