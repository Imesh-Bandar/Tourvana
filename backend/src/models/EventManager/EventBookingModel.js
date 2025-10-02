import mongoose from 'mongoose';

const EventBookingSchema = new mongoose.Schema({
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event ID is required']
  },
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tourist ID is required']
  },
  booking_number: {
    type: String,
    unique: true
  },
  booking_date: {
    type: Date,
    default: Date.now
  },
  number_of_tickets: {
    type: Number,
    required: [true, 'Number of tickets is required'],
    min: [1, 'Number of tickets must be at least 1']
  },
  ticket_type: {
    type: String,
    default: 'standard',
    enum: ['standard', 'vip', 'group', 'student', 'senior']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  total_amount: {
    type: Number,
    required: [true, 'Total amount is required']
  },
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'cash', 'other'],
    default: 'credit_card'
  },
  attendees: [{
    name: String,
    email: String,
    checked_in: {
      type: Boolean,
      default: false
    },
    check_in_time: Date
  }],
  contact_name: {
    type: String,
    required: [true, 'Contact name is required']
  },
  contact_email: {
    type: String,
    required: [true, 'Contact email is required'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  contact_phone: {
    type: String
  },
  special_requests: {
    type: String
  },
  cancellation_reason: {
    type: String
  },
  manager_notes: {
    type: String
  },
  review: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    created_at: Date
  }
}, {
  timestamps: true
});

// Generate booking number before saving
EventBookingSchema.pre('save', function(next) {
  if (!this.booking_number) {
    const timestamp = new Date().getTime();
    const randomNum = Math.floor(Math.random() * 9000) + 1000; // 4-digit random number
    this.booking_number = `EV${timestamp}${randomNum}`;
  }
  next();
});

// Check if model exists before creating it
const EventBooking = mongoose.models.EventBooking || mongoose.model('EventBooking', EventBookingSchema);

export default EventBooking;
