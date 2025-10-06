import mongoose from 'mongoose';

/**
 * Event Ticket Booking Model
 * Handles event ticket bookings and registrations
 */
const eventTicketBookingSchema = new mongoose.Schema({
  // Booking reference
  booking_number: {
    type: String,
    unique: true,
    default: function () {
      return 'ETB' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  
  // Confirmation code for check-in
  confirmation_code: {
    type: String,
    unique: true,
    default: function () {
      return 'EC' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }
  },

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

  // Event details (snapshot at booking time)
  event_title: {
    type: String,
    required: true
  },
  event_date: {
    type: Date,
    required: true
  },
  event_location: {
    type: String,
    required: true
  },
  event_category: {
    type: String,
    default: ''
  },

  // Ticket details
  number_of_tickets: {
    type: Number,
    required: [true, 'Number of tickets is required'],
    min: 1,
    default: 1
  },
  ticket_type: {
    type: String,
    enum: ['regular', 'vip', 'early_bird', 'group', 'student', 'general'],
    default: 'regular'
  },

  // Attendee information
  attendees: [{
    name: {
      type: String,
      required: true
    },
    email: String,
    phone: String,
    age: Number,
    id_number: String,
    special_requirements: String,
    dietary_requirements: [String],
    ticket_number: {
      type: String,
      default: function () {
        return 'T' + Date.now() + Math.floor(Math.random() * 10000);
      }
    }
  }],

  // Primary contact information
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

  // Special requirements
  special_requests: {
    type: String,
    default: ''
  },
  dietary_requirements: {
    type: [String],
    default: []
  },
  accessibility_needs: {
    type: [String],
    default: []
  },

  // Pricing
  ticket_price: {
    type: Number,
    required: true
  },
  subtotal: {
    type: Number,
    required: true,
    default: 0
  },
  service_fee: {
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
    enum: ['pending', 'accepted', 'confirmed', 'rejected', 'checked_in', 'completed', 'cancelled', 'no_show'],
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
  checked_in_at: {
    type: Date
  },
  completed_at: {
    type: Date
  },
  cancelled_at: {
    type: Date
  },
  
  // Check-in details
  checked_in: {
    type: Boolean,
    default: false
  },
  check_in_time: {
    type: Date
  },
  checked_in_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Cancellation details
  cancellation_reason: {
    type: String
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellation_charges: {
    type: Number,
    default: 0
  },
  refund_amount: {
    type: Number,
    default: 0
  },

  // Payment
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partial_refund'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['card', 'cash', 'bank_transfer', 'online', 'wallet'],
    default: 'online'
  },
  payment_date: {
    type: Date
  },
  transaction_id: {
    type: String,
    default: ''
  },

  // Rating and review (after event completion)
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

  // Feedback
  event_feedback: {
    organization_rating: {
      type: Number,
      min: 1,
      max: 5
    },
    venue_rating: {
      type: Number,
      min: 1,
      max: 5
    },
    content_rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String
  },

  // Additional tracking
  notes: {
    type: String,
    default: ''
  },
  source: {
    type: String,
    enum: ['website', 'mobile_app', 'admin', 'partner'],
    default: 'website'
  }
}, {
  timestamps: true
});

// Indexes
eventTicketBookingSchema.index({ tourist_id: 1 });
eventTicketBookingSchema.index({ event_id: 1 });
eventTicketBookingSchema.index({ event_manager_id: 1 });
eventTicketBookingSchema.index({ booking_number: 1 });
eventTicketBookingSchema.index({ confirmation_code: 1 });
eventTicketBookingSchema.index({ status: 1 });
eventTicketBookingSchema.index({ event_date: 1 });
eventTicketBookingSchema.index({ createdAt: -1 });

// Method to check if booking can be cancelled
eventTicketBookingSchema.methods.canBeCancelled = function () {
  if (['cancelled', 'completed', 'checked_in', 'no_show'].includes(this.status)) {
    return false;
  }

  // Check if event is more than 24 hours away
  const eventDate = new Date(this.event_date);
  const now = new Date();
  const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);

  return hoursUntilEvent > 24;
};

// Calculate total amount
eventTicketBookingSchema.methods.calculateTotal = function () {
  this.subtotal = this.ticket_price * this.number_of_tickets;
  this.total_amount = this.subtotal + this.service_fee + this.tax - this.discount;
  return this.total_amount;
};

// Calculate cancellation charges
eventTicketBookingSchema.methods.calculateCancellationCharges = function () {
  const now = new Date();
  const eventDate = new Date(this.event_date);
  const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);

  if (hoursUntilEvent > 168) { // More than 7 days
    this.cancellation_charges = this.total_amount * 0.10;
  } else if (hoursUntilEvent > 72) { // 3-7 days
    this.cancellation_charges = this.total_amount * 0.25;
  } else if (hoursUntilEvent > 24) { // 1-3 days
    this.cancellation_charges = this.total_amount * 0.50;
  } else { // Less than 24 hours
    this.cancellation_charges = this.total_amount * 0.75;
  }

  this.refund_amount = this.total_amount - this.cancellation_charges;
  return {
    charges: this.cancellation_charges,
    refund: this.refund_amount
  };
};

// Check if event is upcoming
eventTicketBookingSchema.methods.isUpcoming = function () {
  const eventDate = new Date(this.event_date);
  const now = new Date();
  return eventDate > now && ['confirmed', 'accepted'].includes(this.status);
};

// Use the singleton pattern to prevent model overwriting
let EventTicketBooking;
try {
  EventTicketBooking = mongoose.model('EventTicketBooking');
} catch (e) {
  EventTicketBooking = mongoose.model('EventTicketBooking', eventTicketBookingSchema);
}

export default EventTicketBooking;
