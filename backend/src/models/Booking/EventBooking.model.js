import mongoose from 'mongoose';

/**
 * Event Booking Model
 * Handles event registrations and bookings
 */
const eventBookingSchema = new mongoose.Schema({
  booking_id: {
    type: String,
    unique: true,
    default: function () {
      return 'EB' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  event_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  number_of_tickets: {
    type: Number,
    required: true,
    min: 1
  },
  attendees: [{
    name: { type: String, required: true },
    email: String,
    age: Number,
    special_requirements: String
  }],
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
  ticket_price: {
    type: Number,
    required: true
  },
  total_amount: {
    type: Number,
    required: true
  },
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['card', 'cash', 'bank_transfer', 'online'],
    default: 'online'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'checked_in', 'completed'],
    default: 'pending'
  },
  manager_response: {
    type: String,
    default: ''
  },
  response_date: {
    type: Date
  },
  confirmed_at: {
    type: Date
  },
  checked_in_at: {
    type: Date
  },
  cancelled_at: {
    type: Date
  },
  cancellation_reason: {
    type: String
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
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
  }
}, {
  timestamps: true
});

// Indexes
eventBookingSchema.index({ tourist_id: 1 });
eventBookingSchema.index({ event_id: 1 });
eventBookingSchema.index({ event_manager_id: 1 });
eventBookingSchema.index({ confirmation_code: 1 });
eventBookingSchema.index({ status: 1 });

// Method to check if booking can be cancelled
eventBookingSchema.methods.canBeCancelled = function () {
  if (['cancelled', 'completed', 'checked_in'].includes(this.status)) {
    return false;
  }

  // Check if event is more than 24 hours away
  const eventDate = new Date(this.event_id.event_date);
  const now = new Date();
  const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);

  return hoursUntilEvent > 24;
};

export default mongoose.model('EventBooking', eventBookingSchema);