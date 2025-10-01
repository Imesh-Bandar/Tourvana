import mongoose from 'mongoose';

/**
 * Tour Guide Booking Model
 * Handles tour guide and trip package bookings
 */
const tourGuideBookingSchema = new mongoose.Schema({
  // Booking reference
  booking_number: {
    type: String,
    unique: true,
    default: function () {
      return 'TG' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },

  // References
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tour_guide_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Booking type
  booking_type: {
    type: String,
    enum: ['package', 'custom'],
    required: true
  },

  // Trip package (if package booking)
  trip_package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TripPackage'
  },
  package_name: String,

  // Trip details
  destination: {
    type: String,
    required: true
  },
  tour_type: {
    type: String,
    enum: ['adventure', 'cultural', 'historical', 'nature', 'city', 'food', 'photography', 'custom'],
    default: 'custom'
  },

  // Dates
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },

  // Group details
  number_of_people: {
    type: Number,
    required: true,
    min: 1
  },
  travelers: [{
    name: String,
    age: Number,
    passport_number: String,
    dietary_requirements: [String],
    special_needs: String
  }],

  // Contact information (primary contact)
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

  // Preferences and requirements
  language_preference: {
    type: String,
    default: 'English'
  },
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
  accommodation_preference: {
    type: String,
    enum: ['no_preference', 'budget', 'mid_range', 'luxury'],
    default: 'no_preference'
  },

  // Services included
  transportation_required: {
    type: Boolean,
    default: false
  },
  accommodation_required: {
    type: Boolean,
    default: false
  },
  meals_required: {
    type: Boolean,
    default: false
  },
  custom_itinerary: {
    type: String,
    default: ''
  },
  custom_activities: {
    type: [String],
    default: []
  },

  // Emergency contact
  emergency_contact: {
    name: String,
    phone: String,
    relationship: String
  },

  // Pricing
  base_price: {
    type: Number,
    default: 0
  },
  custom_quote: {
    type: Number,
    default: 0
  },
  custom_quote_details: String,
  transportation_cost: {
    type: Number,
    default: 0
  },
  accommodation_cost: {
    type: Number,
    default: 0
  },
  meals_cost: {
    type: Number,
    default: 0
  },
  additional_charges: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    default: 0
  },

  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },

  // Guide response
  guide_response: {
    type: String,
    default: ''
  },
  response_date: Date,

  // Trip tracking
  trip_started: {
    type: Boolean,
    default: false
  },
  trip_start_time: Date,
  trip_completed: {
    type: Boolean,
    default: false
  },
  trip_completion_time: Date,

  // Cancellation
  cancelled_at: Date,
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellation_reason: String,
  cancellation_charges: {
    type: Number,
    default: 0
  },
  refund_amount: {
    type: Number,
    default: 0
  },

  // Rating and review (after trip)
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: String,
  tour_guide_rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review_date: Date
}, {
  timestamps: true
});

// Indexes
tourGuideBookingSchema.index({ tourist_id: 1 });
tourGuideBookingSchema.index({ tour_guide_id: 1 });
tourGuideBookingSchema.index({ booking_number: 1 });
tourGuideBookingSchema.index({ status: 1 });
tourGuideBookingSchema.index({ start_date: 1 });

// Method to calculate total amount
tourGuideBookingSchema.methods.calculateTotal = function () {
  const baseAmount = this.custom_quote || this.base_price || 0;
  this.total_amount = baseAmount +
    this.transportation_cost +
    this.accommodation_cost +
    this.meals_cost +
    this.additional_charges;
  return this.total_amount;
};

// Method to check if booking can be cancelled
tourGuideBookingSchema.methods.canBeCancelled = function () {
  if (['cancelled', 'completed'].includes(this.status)) {
    return false;
  }

  // Check if trip start is more than 24 hours away
  const startDate = new Date(this.start_date);
  const now = new Date();
  const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);

  return hoursUntilStart > 24;
};

// Method to calculate cancellation charges
tourGuideBookingSchema.methods.calculateCancellationCharges = function () {
  const now = new Date();
  const startDate = new Date(this.start_date);
  const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);

  if (hoursUntilStart > 168) { // More than 7 days
    return 0;
  } else if (hoursUntilStart > 72) { // 3-7 days
    return this.total_amount * 0.25;
  } else if (hoursUntilStart > 24) { // 1-3 days
    return this.total_amount * 0.50;
  } else { // Less than 24 hours
    return this.total_amount * 0.75;
  }
};

// Method to calculate refund amount
tourGuideBookingSchema.methods.calculateRefund = function () {
  const cancellationCharges = this.calculateCancellationCharges();
  return Math.max(0, this.total_amount - cancellationCharges);
};

export default mongoose.model('TourGuideBooking', tourGuideBookingSchema);