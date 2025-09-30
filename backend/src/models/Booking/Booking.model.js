import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema({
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
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Provider type
  provider_type: {
    type: String,
    enum: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'],
    required: true
  },
  
  // Service details
  service_date: {
    type: Date,
    required: true
  },
  service_time: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in hours
    required: true,
    min: 0.5
  },
  location: {
    type: String,
    required: true
  },
  
  // Group details
  group_size: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  
  // Cost details
  hourly_rate: {
    type: Number,
    default: 0
  },
  total_cost: {
    type: Number,
    required: true,
    min: 0
  },
  final_cost: {
    type: Number // Final cost after provider confirmation
  },
  
  // Contact information
  contact_email: {
    type: String,
    required: true
  },
  contact_number: {
    type: String,
    required: true
  },
  
  // Additional information
  special_requests: {
    type: String,
    default: ''
  },
  additional_info: {
    type: String,
    default: ''
  },
  
  // Booking status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'],
    default: 'pending'
  },
  
  // Provider response
  provider_response: {
    type: String,
    default: ''
  },
  provider_response_date: {
    type: Date
  },
  
  // Confirmation details
  confirmation_date: {
    type: Date
  },
  cancellation_date: {
    type: Date
  },
  cancellation_reason: {
    type: String
  },
  
  // Payment details
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer'],
    default: 'cash'
  },
  payment_date: {
    type: Date
  },
  
  // Notification tracking
  notifications_sent: [{
    type: {
      type: String,
      enum: ['booking_created', 'booking_confirmed', 'booking_rejected', 'booking_cancelled', 'reminder']
    },
    sent_at: {
      type: Date,
      default: Date.now
    },
    recipient: {
      type: String,
      enum: ['tourist', 'provider', 'both']
    }
  }],
  
  // Review and rating (after completion)
  tourist_review: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: Date
  },
  provider_review: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
BookingSchema.index({ tourist_id: 1, createdAt: -1 });
BookingSchema.index({ provider_id: 1, createdAt: -1 });
BookingSchema.index({ booking_id: 1 });
BookingSchema.index({ status: 1, service_date: 1 });
BookingSchema.index({ provider_type: 1, status: 1 });

// Virtual for tourist details
BookingSchema.virtual('tourist', {
  ref: 'User',
  localField: 'tourist_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for provider details
BookingSchema.virtual('provider', {
  ref: 'User',
  localField: 'provider_id',
  foreignField: '_id',
  justOne: true
});

// Generate a unique booking ID **before** validation so it satisfies the required rule
BookingSchema.pre('validate', async function(next) {
  if (this.isNew && !this.booking_id) {
    const count = await mongoose.models.Booking.countDocuments();
    this.booking_id = `BK${Date.now()}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Method to check if booking can be cancelled
BookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const serviceDateTime = new Date(`${this.service_date.toISOString().split('T')[0]}T${this.service_time}`);
  const hoursUntilService = (serviceDateTime - now) / (1000 * 60 * 60);
  
  return this.status === 'confirmed' && hoursUntilService > 24;
};

// Method to check if booking is upcoming
BookingSchema.methods.isUpcoming = function() {
  const now = new Date();
  const serviceDate = new Date(this.service_date);
  return serviceDate > now && (this.status === 'confirmed' || this.status === 'pending');
};

// Method to get booking duration in readable format
BookingSchema.methods.getDurationText = function() {
  if (this.duration < 1) {
    return `${this.duration * 60} minutes`;
  } else if (this.duration === 1) {
    return '1 hour';
  } else if (this.duration < 24) {
    return `${this.duration} hours`;
  } else {
    const days = Math.floor(this.duration / 24);
    const hours = this.duration % 24;
    return `${days} day${days > 1 ? 's' : ''}${hours > 0 ? ` ${hours} hour${hours > 1 ? 's' : ''}` : ''}`;
  }
};

// Static method to get booking statistics
BookingSchema.statics.getStats = async function(providerId, startDate, endDate) {
  const match = { provider_id: mongoose.Types.ObjectId(providerId) };
  
  if (startDate && endDate) {
    match.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }
  
  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total_bookings: { $sum: 1 },
        confirmed_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        pending_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        cancelled_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        total_revenue: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, '$final_cost', 0] }
        },
        average_group_size: { $avg: '$group_size' }
      }
    }
  ]);
  
  return stats[0] || {
    total_bookings: 0,
    confirmed_bookings: 0,
    pending_bookings: 0,
    cancelled_bookings: 0,
    total_revenue: 0,
    average_group_size: 0
  };
};

const GeneralBooking = mongoose.model('GeneralBooking', BookingSchema);

export default GeneralBooking;