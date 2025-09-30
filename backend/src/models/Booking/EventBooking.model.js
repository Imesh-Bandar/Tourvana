import mongoose from 'mongoose';

const EventBookingSchema = new mongoose.Schema({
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
  event_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  
  // Booking details
  number_of_tickets: {
    type: Number,
    required: true,
    min: 1
  },
  ticket_price: {
    type: Number,
    required: true
  },
  total_amount: {
    type: Number,
    required: true
  },
  
  // Attendee information
  attendees: [{
    name: { type: String, required: true },
    email: { type: String, required: true },
    age: { type: Number, min: 0 },
    special_requirements: { type: String, default: '' }
  }],
  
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
  
  // Booking status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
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
  
  // Manager response
  manager_response: {
    type: String,
    default: ''
  },
  
  // Timestamps
  confirmed_at: Date,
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
    default: 'card'
  },
  payment_date: Date,
  
  // Ticket information
  ticket_numbers: [{
    type: String,
    unique: true
  }],
  
  // Check-in status
  checked_in: {
    type: Boolean,
    default: false
  },
  check_in_time: Date,
  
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
EventBookingSchema.index({ tourist_id: 1, createdAt: -1 });
EventBookingSchema.index({ event_manager_id: 1, createdAt: -1 });
EventBookingSchema.index({ event_id: 1, createdAt: -1 });
EventBookingSchema.index({ booking_id: 1 });
EventBookingSchema.index({ status: 1 });

// Generate unique booking ID and ticket numbers
EventBookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.models.EventBooking.countDocuments();
    this.booking_id = `EB${Date.now()}${String(count + 1).padStart(4, '0')}`;
    
    // Generate ticket numbers
    this.ticket_numbers = [];
    for (let i = 0; i < this.number_of_tickets; i++) {
      this.ticket_numbers.push(`TK${this.booking_id}${String(i + 1).padStart(3, '0')}`);
    }
  }
  next();
});

// Virtual for tourist details
EventBookingSchema.virtual('tourist', {
  ref: 'User',
  localField: 'tourist_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for event manager details
EventBookingSchema.virtual('event_manager', {
  ref: 'User',
  localField: 'event_manager_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for event details
EventBookingSchema.virtual('event', {
  ref: 'Event',
  localField: 'event_id',
  foreignField: '_id',
  justOne: true
});

// Method to check if booking can be cancelled
EventBookingSchema.methods.canBeCancelled = function() {
  if (this.status !== 'confirmed') return false;
  
  // Get event date from populated event or assume it's in the future
  if (this.event && this.event.event_date) {
    const eventDate = new Date(this.event.event_date);
    const now = new Date();
    const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);
    return hoursUntilEvent > 24; // Can cancel up to 24 hours before event
  }
  
  return true; // Default to allowing cancellation if event date not available
};

const EventBooking = mongoose.model('EventBooking', EventBookingSchema);

export default EventBooking;