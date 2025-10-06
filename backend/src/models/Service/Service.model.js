// Service Model
const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Provider',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  serviceType: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  duration: {
    type: String, // e.g., "2 hours", "1 day", "3 nights"
    required: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  availability: {
    startDate: Date,
    endDate: Date,
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  images: [{
    url: String,
    alt: String,
    isPrimary: Boolean
  }],
  features: [String], // Array of features/amenities
  inclusions: [String], // What's included
  exclusions: [String], // What's not included
  termsAndConditions: String,
  cancellationPolicy: String,
  isActive: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);