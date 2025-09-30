import mongoose from 'mongoose';

/**
 * Tour Guide Booking Model
 * Handles tour guide and trip package bookings
 */
const tourGuideBookingSchema = new mongoose.Schema({
  // References
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tourist ID is required']
  },
  tour_guide_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tour guide ID is required']
  },
  
  // Booking type
  booking_type: {
    type: String,
    enum: ['package', 'custom'],
    required: [true, 'Booking type is required']
  },
  
  // Trip package (if package booking)
  trip_package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TripPackage'
  },
  package_name: {
    type: String
  },
  
  // Trip details
  destination: {
    type: String,
    required: [true, 'Destination is required']
  },
  tour_type: {
    type: String,
    enum: ['adventure', 'cultural', 'historical', 'nature', 'city', 'food', 'photography', 'custom']
  },
  
  // Dates
  start_date: {
    type: Date,
    required: [true, 'Start date is required']
  },
  end_date: {
    type: Date,
    required: [true, 'End date is required']
  },
  duration_days: {
    type: Number,
    required: true,
    min: 1
  },
  
  // Group details
  number_of_people: {
    type: Number,
    required: [true, 'Number of people is required'],
    min: 1
  },
  travelers: [{
    name: {
      type: String,
      required: true
    },
    age: {
      type: Number
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other']
    },
    special_requirements: {
      type: String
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
    enum: ['budget', 'standard', 'luxury', 'no_preference'],
    default: 'no_preference'
  },
  
  // Custom tour details (for custom bookings)
  custom_itinerary: {
    type: String
  },
  custom_activities: {
    type: [String],
    default: []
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
  
  // Pricing
  base_price: {
    type: Number,
    required: true,
    min: 0
  },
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
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  advance_payment: {
    type: Number,
    default: 0
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  
  // Guide response
  guide_response: {
    type: String,
    default: ''
  },
  response_date: {
    type: Date
  },
  custom_quote: {
    type: Number
  },
  custom_quote_details: {
    type: String
  },
  
  // Payment
  payment_status: {
    type: String,
    enum: ['pending', 'advance_paid', 'fully_paid', 'refunded', 'failed'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer'],
    default: 'online'
  },
  payment_date: {
    type: Date
  },
  
  // Trip tracking
  trip_started: {
    type: Boolean,
    default: false
  },
  trip_start_time: {
    type: Date
  },
  trip_completed: {
    type: Boolean,
    default: false
  },
  trip_completion_time: {
    type: Date
  },
  
  // Meeting point
  meeting_point: {
    location: {
      type: String
    },
    latitude: {
      type: Number
    },
    longitude: {
      type: Number
    },
    instructions: {
      type: String
    }
  },
  
  // Rating and review (after trip)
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
  tour_guide_rating: {
    type: Number,
    min: 1,
    max: 5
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
  },
  cancellation_charges: {
    type: Number,
    default: 0
  },
  
  // Emergency contact
  emergency_contact: {
    name: String,
    phone: String,
    relationship: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
tourGuideBookingSchema.index({ tourist_id: 1, createdAt: -1 });
tourGuideBookingSchema.index({ tour_guide_id: 1, createdAt: -1 });
tourGuideBookingSchema.index({ status: 1 });
tourGuideBookingSchema.index({ start_date: 1, end_date: 1 });
tourGuideBookingSchema.index({ booking_number: 1 });

// Generate unique booking number
tourGuideBookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    if (!this.booking_number) {
      const count = await mongoose.models.TourGuideBooking?.countDocuments() || 0;
      this.booking_number = `TG${Date.now()}${String(count + 1).padStart(4, '0')}`;
    }
    
    // Calculate duration in days
    const start = new Date(this.start_date);
    const end = new Date(this.end_date);
    this.duration_days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  }
  next();
});

// Virtual for booking reference
tourGuideBookingSchema.virtual('booking_reference').get(function() {
  return this.booking_number || `TG${this._id.toString().slice(-8).toUpperCase()}`;
});

// Method to calculate total
tourGuideBookingSchema.methods.calculateTotal = function() {
  this.total_amount = this.base_price + 
                      this.transportation_cost + 
                      this.accommodation_cost + 
                      this.meals_cost + 
                      this.additional_charges + 
                      this.tax - 
                      this.discount;
  return this.total_amount;
};

// Method to check if can be cancelled
tourGuideBookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const tripStart = new Date(this.start_date);
  const daysUntilTrip = (tripStart - now) / (1000 * 60 * 60 * 24);
  
  return ['pending', 'confirmed'].includes(this.status) && daysUntilTrip > 1;
};

// Method to calculate cancellation charges
tourGuideBookingSchema.methods.calculateCancellationCharges = function() {
  const now = new Date();
  const tripStart = new Date(this.start_date);
  const daysUntilTrip = (tripStart - now) / (1000 * 60 * 60 * 24);
  
  if (daysUntilTrip > 14) {
    return 0; // Free cancellation
  } else if (daysUntilTrip > 7) {
    return this.total_amount * 0.25; // 25% charges
  } else if (daysUntilTrip > 3) {
    return this.total_amount * 0.50; // 50% charges
  } else {
    return this.total_amount * 0.75; // 75% charges
  }
};

// Method to calculate refund
tourGuideBookingSchema.methods.calculateRefund = function() {
  const charges = this.calculateCancellationCharges();
  return this.total_amount - charges;
};

const TourGuideBooking = mongoose.model('TourGuideBooking', tourGuideBookingSchema);

export default TourGuideBooking;