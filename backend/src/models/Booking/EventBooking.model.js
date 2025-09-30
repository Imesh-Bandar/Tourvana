import mongoose from 'mongoose';

/**
 * Event Booking Model
 * Handles event registrations and bookings
 */
const eventBookingSchema = new mongoose.Schema({
  // References
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tourist ID is required']
  },
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event ID is required']
  },
  event_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Event manager ID is required']
  },
  
  // Booking details
  number_of_tickets: {
    type: Number,
    required: [true, 'Number of tickets is required'],
    min: 1
  },
  
  // Attendee information
  attendees: [{
    name: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    phone: {
      type: String
    },
    age_group: {
      type: String,
      enum: ['child', 'adult', 'senior']
    },
    special_requirements: {
      type: String,
      default: ''
    }
  }],
  
  // Contact information (primary contact)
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
  
  // Ticket details
  ticket_type: {
    type: String,
    enum: ['general', 'vip', 'premium', 'early_bird', 'group'],
    default: 'general'
  },
  
  // Special requests
  special_requests: {
    type: String,
    default: ''
  },
  dietary_requirements: {
    type: [String],
    default: []
  },
  accessibility_requirements: {
    type: [String],
    default: []
  },
  
  // Pricing
  price_per_ticket: {
    type: Number,
    required: true,
    min: 0
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  booking_fee: {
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
    enum: ['pending', 'confirmed', 'cancelled', 'rejected', 'checked_in', 'completed'],
    default: 'pending'
  },
  
  // Manager response
  manager_response: {
    type: String,
    default: ''
  },
  response_date: {
    type: Date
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
    default: 'online'
  },
  payment_date: {
    type: Date
  },
  
  // Tickets
  ticket_numbers: {
    type: [String],
    default: []
  },
  qr_codes: {
    type: [String],
    default: []
  },
  
  // Check-in tracking
  checked_in: {
    type: Boolean,
    default: false
  },
  check_in_time: {
    type: Date
  },
  
  // Rating and review (after event)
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
  
  // Booking reference
  booking_number: {
    type: String,
    unique: true
  },
  
  // Cancellation
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  refund_amount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
eventBookingSchema.index({ tourist_id: 1, createdAt: -1 });
eventBookingSchema.index({ event_id: 1, createdAt: -1 });
eventBookingSchema.index({ event_manager_id: 1, createdAt: -1 });
eventBookingSchema.index({ status: 1 });
eventBookingSchema.index({ booking_number: 1 });

// Generate unique booking number
eventBookingSchema.pre('save', async function(next) {
  if (this.isNew && !this.booking_number) {
    const count = await mongoose.models.EventBooking?.countDocuments() || 0;
    this.booking_number = `EB${Date.now()}${String(count + 1).padStart(4, '0')}`;
  }
  
  // Generate ticket numbers if not present
  if (this.isNew && this.ticket_numbers.length === 0) {
    for (let i = 0; i < this.number_of_tickets; i++) {
      this.ticket_numbers.push(`TK${Date.now()}${String(i + 1).padStart(3, '0')}`);
    }
  }
  
  next();
});

// Virtual for booking reference
eventBookingSchema.virtual('booking_reference').get(function() {
  return this.booking_number || `EB${this._id.toString().slice(-8).toUpperCase()}`;
});

// Method to calculate total
eventBookingSchema.methods.calculateTotal = function() {
  this.total_amount = this.subtotal + this.booking_fee + this.tax - this.discount;
  return this.total_amount;
};

// Method to check if can be cancelled
eventBookingSchema.methods.canBeCancelled = function() {
  // Can cancel up to 48 hours before event (assuming event date is in Event model)
  return ['pending', 'confirmed'].includes(this.status);
};

// Method to calculate refund amount
eventBookingSchema.methods.calculateRefund = function(eventDate) {
  if (!eventDate) return 0;
  
  const now = new Date();
  const event = new Date(eventDate);
  const hoursUntilEvent = (event - now) / (1000 * 60 * 60);
  
  if (hoursUntilEvent > 168) { // 7 days
    return this.total_amount; // Full refund
  } else if (hoursUntilEvent > 48) { // 2 days
    return this.total_amount * 0.75; // 75% refund
  } else if (hoursUntilEvent > 24) { // 1 day
    return this.total_amount * 0.50; // 50% refund
  } else {
    return 0; // No refund
  }
};

const EventBooking = mongoose.model('EventBooking', eventBookingSchema);

export default EventBooking;