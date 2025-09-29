const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    default: null
  },
  room_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    default: null
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  booking_date: {
    type: Date,
    default: Date.now
  },
  // For room bookings
  check_in_date: {
    type: Date,
    default: null
  },
  check_out_date: {
    type: Date,
    default: null
  },
  guests: {
    type: Number,
    default: 1,
    min: 1
  },
  // For event bookings
  attendees: {
    type: Number,
    default: 1,
    min: 1
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  payment_method: String,
  payment_id: String,
  special_requests: String,
  cancellation_reason: String,
  cancelled_at: Date,
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Indexes
bookingSchema.index({ user_id: 1 });
bookingSchema.index({ event_id: 1 });
bookingSchema.index({ room_id: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ booking_date: 1 });
bookingSchema.index({ check_in_date: 1, check_out_date: 1 });

// Validation: booking must have either event_id or room_id, but not both
bookingSchema.pre('validate', function(next) {
  const hasEvent = !!this.event_id;
  const hasRoom = !!this.room_id;
  
  if (!hasEvent && !hasRoom) {
    return next(new Error('Booking must have either event_id or room_id'));
  }
  
  if (hasEvent && hasRoom) {
    return next(new Error('Booking cannot have both event_id and room_id'));
  }
  
  // Room bookings must have check-in and check-out dates
  if (hasRoom && (!this.check_in_date || !this.check_out_date)) {
    return next(new Error('Room bookings must have check_in_date and check_out_date'));
  }
  
  // Check-out must be after check-in
  if (this.check_in_date && this.check_out_date && this.check_out_date <= this.check_in_date) {
    return next(new Error('Check-out date must be after check-in date'));
  }
  
  next();
});

// Populate related data when queried
bookingSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'user_id',
    select: 'name email profile_picture'
  }).populate({
    path: 'event_id',
    select: 'title event_date start_time end_time location price'
  }).populate({
    path: 'room_id',
    select: 'room_number room_type price_per_night hotel_manager_id'
  });
  next();
});

// Virtual for booking type
bookingSchema.virtual('booking_type').get(function() {
  return this.event_id ? 'event' : 'room';
});

// Virtual for duration (for room bookings)
bookingSchema.virtual('nights').get(function() {
  if (!this.check_in_date || !this.check_out_date) return 0;
  const diffTime = Math.abs(this.check_out_date - this.check_in_date);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to calculate total amount
bookingSchema.methods.calculateTotal = async function() {
  if (this.event_id) {
    const event = await mongoose.model('Event').findById(this.event_id);
    if (event) {
      this.total_amount = event.price * this.attendees;
    }
  } else if (this.room_id) {
    const room = await mongoose.model('Room').findById(this.room_id);
    if (room && this.check_in_date && this.check_out_date) {
      const nights = this.nights;
      this.total_amount = room.price_per_night * nights;
    }
  }
  return this.total_amount;
};

// Method to cancel booking
bookingSchema.methods.cancel = function(cancelledBy, reason) {
  this.status = 'cancelled';
  this.cancelled_at = new Date();
  this.cancelled_by = cancelledBy;
  this.cancellation_reason = reason;
  return this.save();
};

module.exports = mongoose.model('Booking', bookingSchema);