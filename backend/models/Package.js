const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  hotel_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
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
  price: {
    type: Number,
    required: true,
    min: 0
  },
  duration_days: {
    type: Number,
    required: true,
    min: 1
  },
  included_services: [String],
  image_urls: [String],
  is_active: {
    type: Boolean,
    default: true
  },
  max_guests: {
    type: Number,
    default: 2,
    min: 1
  },
  category: {
    type: String,
    enum: ['honeymoon', 'family', 'business', 'adventure', 'luxury', 'budget'],
    default: 'family'
  },
  availability: {
    start_date: Date,
    end_date: Date
  },
  terms_conditions: String,
  cancellation_policy: String
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Indexes
packageSchema.index({ hotel_manager_id: 1 });
packageSchema.index({ is_active: 1 });
packageSchema.index({ category: 1 });
packageSchema.index({ price: 1 });

// Populate hotel manager info when queried
packageSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'hotel_manager_id',
    select: 'name email profile_picture roles.hotel_manager'
  });
  next();
});

module.exports = mongoose.model('Package', packageSchema);