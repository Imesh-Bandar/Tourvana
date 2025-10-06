import mongoose from 'mongoose';

const UniversalBookingSchema = new mongoose.Schema({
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
    required: true,
    index: true
  },
  tourist_name: {
    type: String,
    required: true
  },
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  provider_name: {
    type: String,
    required: true
  },
  
  // Provider and Service type
  provider_type: {
    type: String,
    enum: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'],
    required: true,
    index: true
  },
  service_type: {
    type: String,
    enum: ['service', 'offer'],
    required: true
  },
  
  // Service/Offer details
  service_id: {
    type: String,
    required: true
  },
  service_name: {
    type: String,
    required: true
  },
  service_description: String,
  service_category: String, // e.g., 'Food Package', 'City Tour', 'Wedding Event', 'Deluxe Room'
  
  // Common Booking Details
  booking_date: {
    type: Date,
    default: Date.now
  },
  service_date: {
    type: Date,
    required: function() { return this.provider_type !== 'hotel_manager'; }
  },
  service_time: {
    type: String,
    required: function() { return this.provider_type !== 'hotel_manager'; }
  },
  location: {
    type: String,
    required: true
  },
  
  // Contact Information
  contact_name: {
    type: String,
    required: true
  },
  contact_email: {
    type: String,
    required: true,
    lowercase: true
  },
  contact_phone: {
    type: String,
    required: true
  },
  
  // Provider-specific fields
  // Food Provider
  food_details: {
    delivery_address: String,
    meal_type: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snacks', 'buffet']
    },
    quantity: {
      type: Number,
      min: 1
    },
    dietary_restrictions: String,
    delivery_type: {
      type: String,
      enum: ['delivery', 'pickup', 'dine-in']
    },
    preparation_time: String
  },
  
  // Event Manager
  event_details: {
    event_type: {
      type: String,
      enum: ['wedding', 'birthday', 'corporate', 'conference', 'festival', 'other']
    },
    venue_address: String,
    number_of_guests: {
      type: Number,
      min: 1
    },
    event_duration: {
      type: Number, // in hours
      min: 1
    },
    decoration_theme: String,
    catering_required: Boolean,
    entertainment_required: Boolean,
    photography_required: Boolean,
    event_date: Date,
    event_time: String
  },
  
  // Hotel Manager
  hotel_details: {
    check_in_date: Date,
    check_out_date: Date,
    number_of_rooms: {
      type: Number,
      min: 1,
      default: 1
    },
    number_of_guests: {
      type: Number,
      min: 1,
      default: 2
    },
    room_type: {
      type: String,
      enum: ['standard', 'deluxe', 'suite', 'executive', 'presidential']
    },
    bed_preference: {
      type: String,
      enum: ['single', 'double', 'twin', 'king']
    },
    breakfast_included: Boolean,
    airport_transfer: Boolean,
    special_amenities: [String]
  },
  
  // Tour Guide
  tour_details: {
    tour_package: String,
    pickup_location: String,
    drop_location: String,
    number_of_tourists: {
      type: Number,
      min: 1
    },
    tour_duration: {
      type: Number, // in days
      min: 1
    },
    language_preference: String,
    transportation_included: Boolean,
    accommodation_included: Boolean,
    meals_included: Boolean,
    destinations: [String],
    activities: [String]
  },
  
  // Pricing and Payment
  base_price: {
    type: Number,
    required: true,
    min: 0
  },
  discount_amount: {
    type: Number,
    default: 0
  },
  tax_amount: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer', 'wallet'],
    default: 'cash'
  },
  payment_status: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'pending'
  },
  payment_date: Date,
  transaction_id: String,
  
  // Booking Status
  status: {
    type: String,
    enum: [
      'pending',        // Initial state - waiting for provider confirmation
      'confirmed',      // Provider accepted
      'rejected',       // Provider rejected
      'cancelled',      // Cancelled by tourist or provider
      'in_progress',    // Service is being provided
      'completed',      // Service completed successfully
      'failed',         // Service failed
      'refunded'        // Refund processed
    ],
    default: 'pending',
    index: true
  },
  
  // Status History
  status_history: [{
    status: String,
    changed_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changed_at: {
      type: Date,
      default: Date.now
    },
    reason: String,
    notes: String
  }],
  
  // Provider Response
  provider_response: {
    accepted: Boolean,
    response_date: Date,
    response_message: String,
    alternative_date: Date,
    alternative_time: String,
    modified_price: Number
  },
  
  // Special Requests and Notes
  special_requests: String,
  provider_notes: String,
  internal_notes: String,
  
  // Cancellation Details
  cancellation: {
    cancelled_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancellation_date: Date,
    cancellation_reason: String,
    refund_amount: Number,
    refund_status: {
      type: String,
      enum: ['pending', 'processed', 'failed']
    },
    refund_date: Date
  },
  
  // Reviews and Ratings
  tourist_review: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: Date,
    images: [String],
    helpful_count: {
      type: Number,
      default: 0
    }
  },
  provider_feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: Date
  },
  
  // Comments Thread for communication
  comments: [{
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    user_name: String,
    user_role: {
      type: String,
      enum: ['tourist', 'provider', 'admin']
    },
    message: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    is_read: {
      type: Boolean,
      default: false
    },
    attachments: [String]
  }],
  
  // Notifications tracking
  notifications_sent: [{
    type: {
      type: String,
      enum: [
        'booking_created',
        'booking_confirmed',
        'booking_rejected',
        'booking_cancelled',
        'booking_modified',
        'payment_received',
        'reminder_24h',
        'reminder_1h',
        'review_request',
        'message_received'
      ]
    },
    sent_at: {
      type: Date,
      default: Date.now
    },
    recipient: {
      type: String,
      enum: ['tourist', 'provider', 'both']
    },
    channel: {
      type: String,
      enum: ['email', 'sms', 'push', 'in_app'],
      default: 'in_app'
    },
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed'],
      default: 'sent'
    }
  }],
  
  // Metadata
  source: {
    type: String,
    enum: ['website', 'mobile_app', 'admin', 'api'],
    default: 'website'
  },
  ip_address: String,
  user_agent: String,
  
  // Offer-specific fields (if booking an offer)
  offer_details: {
    original_price: Number,
    discounted_price: Number,
    discount_percentage: Number,
    offer_valid_until: Date,
    offer_terms: [String],
    promo_code: String
  },
  
  // Analytics and Tracking
  analytics: {
    time_to_confirm: Number, // minutes from creation to confirmation
    time_to_complete: Number, // minutes from confirmation to completion
    provider_response_time: Number, // minutes for provider to respond
    total_messages: {
      type: Number,
      default: 0
    },
    customer_satisfaction_score: Number
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
UniversalBookingSchema.index({ tourist_id: 1, createdAt: -1 });
UniversalBookingSchema.index({ provider_id: 1, createdAt: -1 });
UniversalBookingSchema.index({ booking_id: 1 });
UniversalBookingSchema.index({ status: 1, service_date: 1 });
UniversalBookingSchema.index({ provider_type: 1, status: 1 });
UniversalBookingSchema.index({ service_date: 1 });
UniversalBookingSchema.index({ 'hotel_details.check_in_date': 1 });
UniversalBookingSchema.index({ 'event_details.event_date': 1 });

// Virtual for tourist details
UniversalBookingSchema.virtual('tourist', {
  ref: 'User',
  localField: 'tourist_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for provider details
UniversalBookingSchema.virtual('provider', {
  ref: 'User',
  localField: 'provider_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for booking duration
UniversalBookingSchema.virtual('duration').get(function() {
  if (this.provider_type === 'hotel_manager' && this.hotel_details) {
    const checkIn = new Date(this.hotel_details.check_in_date);
    const checkOut = new Date(this.hotel_details.check_out_date);
    return Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  } else if (this.provider_type === 'event_manager' && this.event_details) {
    return this.event_details.event_duration;
  } else if (this.provider_type === 'tour_guide' && this.tour_details) {
    return this.tour_details.tour_duration;
  }
  return 1;
});

// Generate unique booking ID
UniversalBookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    const prefix = {
      food_provider: 'FD',
      tour_guide: 'TR',
      event_manager: 'EV',
      hotel_manager: 'HT'
    }[this.provider_type] || 'BK';
    
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    this.booking_id = `${prefix}${timestamp}${String(random).padStart(3, '0')}`;
    
    // Add initial status to history
    this.status_history.push({
      status: 'pending',
      changed_by: this.tourist_id,
      changed_at: new Date(),
      reason: 'Booking created'
    });
  }
  
  // Calculate total amount if not set
  if (!this.total_amount && this.base_price) {
    this.total_amount = this.base_price - (this.discount_amount || 0) + (this.tax_amount || 0);
  }
  
  next();
});

// Method to check if booking can be cancelled
UniversalBookingSchema.methods.canBeCancelled = function() {
  if (['completed', 'cancelled', 'refunded'].includes(this.status)) {
    return false;
  }
  
  const now = new Date();
  let serviceDateTime;
  
  if (this.provider_type === 'hotel_manager' && this.hotel_details) {
    serviceDateTime = new Date(this.hotel_details.check_in_date);
  } else if (this.provider_type === 'event_manager' && this.event_details) {
    serviceDateTime = new Date(this.event_details.event_date);
  } else {
    serviceDateTime = new Date(this.service_date);
  }
  
  const hoursUntilService = (serviceDateTime - now) / (1000 * 60 * 60);
  
  // Can cancel if more than 24 hours before service
  return hoursUntilService > 24;
};

// Method to calculate refund amount
UniversalBookingSchema.methods.calculateRefundAmount = function() {
  if (!this.canBeCancelled()) {
    return 0;
  }
  
  const now = new Date();
  let serviceDateTime;
  
  if (this.provider_type === 'hotel_manager' && this.hotel_details) {
    serviceDateTime = new Date(this.hotel_details.check_in_date);
  } else if (this.provider_type === 'event_manager' && this.event_details) {
    serviceDateTime = new Date(this.event_details.event_date);
  } else {
    serviceDateTime = new Date(this.service_date);
  }
  
  const hoursUntilService = (serviceDateTime - now) / (1000 * 60 * 60);
  
  // Refund policy based on time
  if (hoursUntilService > 168) { // > 7 days
    return this.total_amount * 1.0; // 100% refund
  } else if (hoursUntilService > 72) { // > 3 days
    return this.total_amount * 0.75; // 75% refund
  } else if (hoursUntilService > 24) { // > 1 day
    return this.total_amount * 0.5; // 50% refund
  }
  
  return 0;
};

// Method to update booking status
UniversalBookingSchema.methods.updateStatus = async function(newStatus, userId, reason = '') {
  const oldStatus = this.status;
  this.status = newStatus;
  
  this.status_history.push({
    status: newStatus,
    changed_by: userId,
    changed_at: new Date(),
    reason: reason || `Status changed from ${oldStatus} to ${newStatus}`
  });
  
  // Update analytics
  if (newStatus === 'confirmed' && oldStatus === 'pending') {
    this.analytics.time_to_confirm = (Date.now() - this.createdAt) / (1000 * 60); // in minutes
  } else if (newStatus === 'completed' && this.analytics.time_to_confirm) {
    this.analytics.time_to_complete = (Date.now() - this.createdAt) / (1000 * 60) - this.analytics.time_to_confirm;
  }
  
  return this.save();
};

// Method to add comment
UniversalBookingSchema.methods.addComment = async function(userId, userName, userRole, message, attachments = []) {
  this.comments.push({
    user_id: userId,
    user_name: userName,
    user_role: userRole,
    message,
    attachments,
    timestamp: new Date()
  });
  
  this.analytics.total_messages = (this.analytics.total_messages || 0) + 1;
  
  return this.save();
};

// Method to send notification
UniversalBookingSchema.methods.sendNotification = async function(type, recipient, channel = 'in_app') {
  this.notifications_sent.push({
    type,
    recipient,
    channel,
    sent_at: new Date(),
    status: 'sent'
  });
  
  return this.save();
};

// Static method to get booking statistics for tourist
UniversalBookingSchema.statics.getTouristStats = async function(touristId) {
  const stats = await this.aggregate([
    { $match: { tourist_id: mongoose.Types.ObjectId(touristId) } },
    {
      $group: {
        _id: null,
        total_bookings: { $sum: 1 },
        active_bookings: {
          $sum: {
            $cond: [{ $in: ['$status', ['pending', 'confirmed', 'in_progress']] }, 1, 0]
          }
        },
        completed_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        cancelled_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        total_spent: {
          $sum: {
            $cond: [{ $in: ['$status', ['completed', 'in_progress']] }, '$total_amount', 0]
          }
        }
      }
    },
    {
      $lookup: {
        from: 'users',
        pipeline: [
          { $match: { _id: mongoose.Types.ObjectId(touristId) } },
          {
            $group: {
              _id: null,
              favorite_provider_type: { $first: '$provider_type' }
            }
          }
        ],
        as: 'user_prefs'
      }
    }
  ]);
  
  return stats[0] || {
    total_bookings: 0,
    active_bookings: 0,
    completed_bookings: 0,
    cancelled_bookings: 0,
    total_spent: 0
  };
};

// Static method to get provider statistics
UniversalBookingSchema.statics.getProviderStats = async function(providerId, startDate, endDate) {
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
        pending_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        confirmed_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        completed_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        cancelled_bookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        total_revenue: {
          $sum: {
            $cond: [{ $eq: ['$status', 'completed'] }, '$total_amount', 0]
          }
        },
        average_rating: {
          $avg: '$tourist_review.rating'
        },
        total_reviews: {
          $sum: {
            $cond: [{ $ne: ['$tourist_review', null] }, 1, 0]
          }
        },
        average_response_time: {
          $avg: '$analytics.provider_response_time'
        }
      }
    }
  ]);
  
  return stats[0] || {
    total_bookings: 0,
    pending_bookings: 0,
    confirmed_bookings: 0,
    completed_bookings: 0,
    cancelled_bookings: 0,
    total_revenue: 0,
    average_rating: 0,
    total_reviews: 0,
    average_response_time: 0
  };
};

const UniversalBooking = mongoose.model('UniversalBooking', UniversalBookingSchema);

export default UniversalBooking;