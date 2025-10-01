import mongoose from 'mongoose';

/**
 * Trip Package Model for Tour Guides
 */
const tripPackageSchema = new mongoose.Schema({
  tour_guide_id: {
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
    enum: ['adventure', 'cultural', 'historical', 'nature', 'city', 'food', 'photography', 'custom'],
    required: true
  },
  duration: {
    days: {
      type: Number,
      required: true,
      min: 1
    },
    nights: {
      type: Number,
      required: true,
      min: 0
    }
  },
  price_per_person: {
    type: Number,
    required: true,
    min: 0
  },
  min_group_size: {
    type: Number,
    default: 1,
    min: 1
  },
  max_group_size: {
    type: Number,
    default: 10,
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
  inclusions: {
    type: [String],
    default: []
  },
  exclusions: {
    type: [String],
    default: []
  },
  itinerary: [{
    day: Number,
    title: String,
    description: String,
    activities: [String],
    meals: [String],
    accommodation: String
  }],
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
  equipment_provided: {
    type: [String],
    default: []
  },
  what_to_bring: {
    type: [String],
    default: []
  },
  cancellation_policy: {
    type: String,
    default: 'Standard cancellation policy applies'
  },
  special_requirements: {
    type: String,
    default: ''
  },
  images: {
    type: [String],
    default: []
  },
  cover_image: {
    type: String,
    default: ''
  },
  is_active: {
    type: Boolean,
    default: true
  },
  is_featured: {
    type: Boolean,
    default: false
  },
  available_dates: [{
    start_date: Date,
    end_date: Date,
    available_spots: Number
  }],
  total_bookings: {
    type: Number,
    default: 0
  },
  total_reviews: {
    type: Number,
    default: 0
  },
  average_rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  seasonal_pricing: [{
    season: String,
    start_date: Date,
    end_date: Date,
    price_multiplier: {
      type: Number,
      default: 1
    }
  }],
  group_discounts: [{
    min_size: Number,
    discount_percentage: Number
  }]
}, {
  timestamps: true
});

// Indexes
tripPackageSchema.index({ tour_guide_id: 1 });
tripPackageSchema.index({ destination: 1 });
tripPackageSchema.index({ tour_type: 1 });
tripPackageSchema.index({ is_active: 1 });
tripPackageSchema.index({ price_per_person: 1 });
tripPackageSchema.index({ average_rating: -1 });

// Method to calculate price with discounts
tripPackageSchema.methods.calculatePrice = function (groupSize) {
  let basePrice = this.price_per_person * groupSize;

  // Apply group discounts
  if (this.group_discounts && this.group_discounts.length > 0) {
    const applicableDiscount = this.group_discounts
      .filter(discount => groupSize >= discount.min_size)
      .sort((a, b) => b.discount_percentage - a.discount_percentage)[0];

    if (applicableDiscount) {
      basePrice = basePrice * (1 - applicableDiscount.discount_percentage / 100);
    }
  }

  return Math.round(basePrice * 100) / 100; // Round to 2 decimal places
};

export default mongoose.model('TripPackage', tripPackageSchema);