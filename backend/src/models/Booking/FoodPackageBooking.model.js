import mongoose from 'mongoose';

/**
 * Food Package Booking Model
 * Handles bookings for food packages
 */
const foodPackageBookingSchema = new mongoose.Schema({
  // Booking reference
  booking_number: {
    type: String,
    unique: true,
    default: function () {
      return 'FPB' + Date.now() + Math.floor(Math.random() * 1000);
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
  package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodPackage',
    required: [true, 'Package ID is required']
  },

  // Package details (snapshot at booking time)
  package_name: {
    type: String,
    required: true
  },
  package_description: {
    type: String,
    default: ''
  },
  package_items: [{
    name: String,
    quantity: Number
  }],
  serves: {
    type: Number,
    default: 1
  },

  // Booking details
  number_of_packages: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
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
    enum: ['delivery', 'pickup', 'catering'],
    default: 'delivery'
  },

  // Event details (if catering)
  event_type: {
    type: String,
    enum: ['wedding', 'birthday', 'corporate', 'party', 'other'],
    default: 'other'
  },
  event_date: {
    type: Date
  },
  guest_count: {
    type: Number,
    min: 1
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
  customization_requests: {
    type: String,
    default: ''
  },

  // Pricing
  package_price: {
    type: Number,
    required: true
  },
  subtotal: {
    type: Number,
    required: true,
    default: 0
  },
  delivery_fee: {
    type: Number,
    default: 0
  },
  service_charge: {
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
    enum: ['pending', 'partial', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'wallet', 'bank_transfer'],
    default: 'cash'
  },
  advance_payment: {
    type: Number,
    default: 0
  },
  balance_payment: {
    type: Number,
    default: 0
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
foodPackageBookingSchema.index({ tourist_id: 1 });
foodPackageBookingSchema.index({ provider_id: 1 });
foodPackageBookingSchema.index({ package_id: 1 });
foodPackageBookingSchema.index({ booking_number: 1 });
foodPackageBookingSchema.index({ booking_date: 1 });
foodPackageBookingSchema.index({ status: 1 });
foodPackageBookingSchema.index({ createdAt: -1 });

// Method to check if booking can be cancelled
foodPackageBookingSchema.methods.canBeCancelled = function () {
  return ['pending', 'accepted', 'confirmed'].includes(this.status);
};

// Calculate total amount
foodPackageBookingSchema.methods.calculateTotal = function () {
  this.subtotal = this.package_price * this.number_of_packages;
  this.total_amount = this.subtotal + this.delivery_fee + this.service_charge + this.tax - this.discount;
  return this.total_amount;
};

// Calculate cancellation charges (if needed)
foodPackageBookingSchema.methods.calculateCancellationCharges = function () {
  const now = new Date();
  const bookingDate = new Date(this.booking_date);
  const hoursUntilBooking = (bookingDate - now) / (1000 * 60 * 60);

  if (hoursUntilBooking > 48) { // More than 48 hours
    return 0;
  } else if (hoursUntilBooking > 24) { // 24-48 hours
    return this.total_amount * 0.25;
  } else if (hoursUntilBooking > 12) { // 12-24 hours
    return this.total_amount * 0.50;
  } else { // Less than 12 hours
    return this.total_amount * 0.75;
  }
};

// Use the singleton pattern to prevent model overwriting
let FoodPackageBooking;
try {
  FoodPackageBooking = mongoose.model('FoodPackageBooking');
} catch (e) {
  FoodPackageBooking = mongoose.model('FoodPackageBooking', foodPackageBookingSchema);
}

export default FoodPackageBooking;
