const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Location',
    default: null
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  event_date: {
    type: Date,
    required: true
  },
  start_time: {
    type: String,
    required: true
  },
  end_time: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  registered_count: {
    type: Number,
    default: 0,
    min: 0
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  image_url: {
    type: String,
    default: null
  },
  is_featured: {
    type: Boolean,
    default: false
  },
  is_active: {
    type: Boolean,
    default: true
  },
  location: {
    type: String,
    trim: true
  },
  tags: [String],
  requirements: [String],
  cancellation_policy: {
    type: String,
    default: 'Standard cancellation policy applies'
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Indexes for better query performance
eventSchema.index({ manager_id: 1 });
eventSchema.index({ event_date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ is_featured: 1 });
eventSchema.index({ is_active: 1 });
eventSchema.index({ location: 'text', title: 'text', description: 'text' });

// Virtual for availability
eventSchema.virtual('is_available').get(function() {
  return this.is_active && this.registered_count < this.capacity && this.event_date > new Date();
});

// Virtual for spots remaining
eventSchema.virtual('spots_remaining').get(function() {
  return Math.max(0, this.capacity - this.registered_count);
});

// Populate manager info when queried
eventSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'manager_id',
    select: 'name email profile_picture roles.event_manager'
  });
  next();
});

// Update registered count when booking is created/cancelled
eventSchema.methods.updateRegisteredCount = async function() {
  const Booking = mongoose.model('Booking');
  const count = await Booking.countDocuments({
    event_id: this._id,
    status: 'approved'
  });
  this.registered_count = count;
  return this.save();
};

module.exports = mongoose.model('Event', eventSchema);