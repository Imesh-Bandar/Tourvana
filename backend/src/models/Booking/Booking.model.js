import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  // User making the booking
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Booking type and reference
  booking_type: {
    type: String,
    enum: ['tour_guide', 'hotel_room', 'general'],
    required: true,
    index: true
  },
  
  // Provider details
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Booking dates
  booking_date: {
    type: Date,
    default: Date.now
  },
  check_in_date: {
    type: Date,
    required: true
  },
  check_out_date: {
    type: Date,
    required: true
  },
  
  // Number of guests
  number_of_guests: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  
  // Booking status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'],
    default: 'pending',
    index: true
  },
  
  // Payment information
  total_amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  payment_status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  payment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    index: true
  },
  payment_method: {
    type: String,
    enum: ['card', 'cash', 'digital_wallet'],
    default: 'card'
  },
  stripe_payment_intent_id: String,
  
  // Location information
  pickup_location: {
    address: String,
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },
    place_id: String,
    formatted_address: String
  },
  
  destination_location: {
    address: String,
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },
    place_id: String,
    formatted_address: String
  },
  
  // Route information (for tour guides)
  route_info: {
    distance: Number, // in kilometers
    duration: Number, // in minutes
    waypoints: [{
      name: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      place_id: String
    }]
  },
  
  // Additional services
  additional_services: [{
    service_name: String,
    price: {
      type: mongoose.Schema.Types.Decimal128,
      get: (v) => parseFloat(v.toString()),
      set: (v) => parseFloat(v).toFixed(2)
    },
    quantity: Number
  }],
  
  // Special requirements
  special_requirements: {
    type: String,
    maxlength: 1000
  },
  
  // Contact information
  contact_info: {
    name: String,
    email: String,
    phone: String,
    emergency_contact: {
      name: String,
      phone: String,
      relationship: String
    }
  },
  
  // Cancellation details
  cancellation: {
    cancelled_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelled_at: Date,
    reason: String,
    refund_amount: {
      type: mongoose.Schema.Types.Decimal128,
      get: (v) => v ? parseFloat(v.toString()) : 0,
      set: (v) => parseFloat(v).toFixed(2)
    }
  },
  
  // Review reference
  review_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  },
  
  // Metadata
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  
  // Timestamps
  created_at: {
    type: Date,
    default: Date.now,
    required: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { getters: true },
  toObject: { getters: true }
});

// Indexes for better performance
bookingSchema.index({ user_id: 1, created_at: -1 });
bookingSchema.index({ provider_id: 1, created_at: -1 });
bookingSchema.index({ status: 1, booking_date: -1 });
bookingSchema.index({ check_in_date: 1, check_out_date: 1 });

// Virtual for booking duration (in days)
bookingSchema.virtual('duration_days').get(function() {
  if (this.check_in_date && this.check_out_date) {
    const diffTime = Math.abs(this.check_out_date - this.check_in_date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
  return 0;
});

// Pre-save hook
bookingSchema.pre('save', function(next) {
  this.updated_at = new Date();
  
  // Validate date logic
  if (this.check_out_date <= this.check_in_date) {
    return next(new Error('Check-out date must be after check-in date'));
  }
  
  next();
});

// Method to cancel booking
bookingSchema.methods.cancelBooking = async function(userId, reason, refundAmount = 0) {
  this.status = 'cancelled';
  this.cancellation = {
    cancelled_by: userId,
    cancelled_at: new Date(),
    reason: reason,
    refund_amount: refundAmount
  };
  
  if (refundAmount > 0) {
    this.payment_status = 'refunded';
  }
  
  return this.save();
};

// Method to confirm booking
bookingSchema.methods.confirmBooking = async function() {
  this.status = 'confirmed';
  return this.save();
};

// Static method to find overlapping bookings
bookingSchema.statics.findOverlapping = async function(providerId, checkIn, checkOut, excludeBookingId = null) {
  const query = {
    provider_id: providerId,
    status: { $in: ['confirmed', 'pending'] },
    $or: [
      {
        check_in_date: { $lte: checkOut },
        check_out_date: { $gte: checkIn }
      }
    ]
  };
  
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }
  
  return this.find(query);
};

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;