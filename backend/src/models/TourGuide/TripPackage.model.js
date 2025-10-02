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
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in hours
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  max_participants: {
    type: Number,
    required: true
  },
  locations: [{
    name: String,
    description: String
  }],
  included_services: [String],
  excluded_services: [String],
  requirements: [String],
  images: [String],
  is_available: {
    type: Boolean,
    default: true
  },
  cancellation_policy: {
    type: String,
    default: 'Standard 24-hour cancellation policy applies'
  }
}, {
  timestamps: true
});

const TripPackage = mongoose.model('TripPackage', tripPackageSchema);

export default TripPackage;