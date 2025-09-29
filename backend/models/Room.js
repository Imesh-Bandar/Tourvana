const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  hotel_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  room_number: {
    type: String,
    required: true,
    trim: true
  },
  room_type: {
    type: String,
    required: true,
    trim: true
  },
  price_per_night: {
    type: Number,
    required: true,
    min: 0
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  amenities: [String],
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  image_urls: [String],
  is_available: {
    type: Boolean,
    default: true
  },
  floor: Number,
  size_sqm: Number,
  bed_type: String,
  view_type: String,
  special_features: [String]
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Compound index to ensure unique room numbers per hotel manager
roomSchema.index({ hotel_manager_id: 1, room_number: 1 }, { unique: true });
roomSchema.index({ hotel_manager_id: 1 });
roomSchema.index({ is_available: 1 });
roomSchema.index({ price_per_night: 1 });
roomSchema.index({ capacity: 1 });

// Populate hotel manager info when queried
roomSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'hotel_manager_id',
    select: 'name email profile_picture roles.hotel_manager'
  });
  next();
});

// Check availability for specific dates
roomSchema.methods.isAvailableForDates = async function(checkIn, checkOut) {
  if (!this.is_available) return false;
  
  const Booking = mongoose.model('Booking');
  const conflictingBookings = await Booking.find({
    room_id: this._id,
    status: { $in: ['approved', 'pending'] },
    $or: [
      {
        check_in_date: { $lt: checkOut },
        check_out_date: { $gt: checkIn }
      }
    ]
  });
  
  return conflictingBookings.length === 0;
};

module.exports = mongoose.model('Room', roomSchema);