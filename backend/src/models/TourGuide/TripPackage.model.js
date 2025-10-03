import mongoose from 'mongoose';

/**
 * Trip Package Model for Tour Guides
 */
const tripPackageSchema = new mongoose.Schema({
  guide_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  package_name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  tour_type: {
    type: String,
    enum: [
      'adventure', 'cultural', 'historical', 'nature', 'city', 'food', 'photography', 'custom'
    ],
    default: 'cultural'
  },
  duration: {
    days: { type: Number, required: true, min: 1 },
    nights: { type: Number, required: true, min: 0 }
  },
  price_per_person: {
    type: Number,
    required: true,
    min: 0
  },
  min_group_size: {
    type: Number,
    required: true,
    min: 1
  },
  max_group_size: {
    type: Number,
    required: true,
    min: 1
  },
  difficulty_level: {
    type: String,
    enum: ['easy', 'moderate', 'challenging', 'extreme'],
    default: 'moderate'
  },
  languages_offered: {
    type: [String],
    default: ['English']
  },
  transportation_included: {
    type: Boolean,
    default: false
  },
  accommodation_included: {
    type: Boolean,
    default: false
  },
  meals_included: {
    type: Boolean,
    default: false
  },
  cancellation_policy: {
    type: String,
    default: 'Standard cancellation policy applies'
  },
  special_requirements: {
    type: String,
    default: ''
  },
  is_active: {
    type: Boolean,
    default: true
  },
  images: [String], // keep for future use
}, {
  timestamps: true
});

const TripPackage = mongoose.model('TripPackage', tripPackageSchema);

export default TripPackage;