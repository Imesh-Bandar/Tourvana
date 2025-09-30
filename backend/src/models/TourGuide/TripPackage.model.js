import mongoose from 'mongoose';

/**
 * Trip Package Model for Tour Guides
 */
const tripPackageSchema = new mongoose.Schema({
  tour_guide_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tour guide ID is required']
  },
  
  // Package details
  package_name: {
    type: String,
    required: [true, 'Package name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true
  },
  
  // Tour type and category
  tour_type: {
    type: String,
    enum: ['adventure', 'cultural', 'historical', 'nature', 'city', 'food', 'photography', 'custom'],
    required: [true, 'Tour type is required']
  },
  difficulty_level: {
    type: String,
    enum: ['easy', 'moderate', 'challenging', 'difficult'],
    default: 'moderate'
  },
  
  // Duration
  duration: {
    days: {
      type: Number,
      required: [true, 'Duration in days is required'],
      min: 1
    },
    nights: {
      type: Number,
      required: [true, 'Duration in nights is required'],
      min: 0
    }
  },
  
  // Itinerary
  itinerary: [{
    day: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    activities: [String],
    meals_included: {
      type: [String],
      enum: ['breakfast', 'lunch', 'dinner', 'snacks']
    },
    accommodation: {
      type: String
    }
  }],
  
  // Inclusions and exclusions
  inclusions: {
    type: [String],
    default: []
  },
  exclusions: {
    type: [String],
    default: []
  },
  
  // Pricing
  price_per_person: {
    type: Number,
    required: [true, 'Price per person is required'],
    min: 0
  },
  group_discount: {
    min_people: {
      type: Number,
      default: 0
    },
    discount_percentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  
  // Capacity
  min_group_size: {
    type: Number,
    default: 1,
    min: 1
  },
  max_group_size: {
    type: Number,
    required: [true, 'Maximum group size is required'],
    min: 1
  },
  
  // Languages
  languages_offered: {
    type: [String],
    required: [true, 'At least one language is required']
  },
  
  // Transportation
  transportation_included: {
    type: Boolean,
    default: false
  },
  transportation_type: {
    type: String,
    enum: ['bus', 'car', 'van', 'train', 'boat', 'walking', 'mixed'],
  },
  
  // Accommodation
  accommodation_included: {
    type: Boolean,
    default: false
  },
  accommodation_type: {
    type: String,
    enum: ['hotel', 'resort', 'hostel', 'camping', 'homestay', 'guesthouse']
  },
  
  // Meals
  meals_included: {
    type: Boolean,
    default: false
  },
  meal_plan: {
    type: String,
    enum: ['breakfast_only', 'half_board', 'full_board', 'all_inclusive']
  },
  
  // Requirements and restrictions
  age_restriction: {
    min_age: {
      type: Number,
      default: 0
    },
    max_age: {
      type: Number,
      default: 100
    }
  },
  fitness_level_required: {
    type: String,
    enum: ['none', 'basic', 'moderate', 'good', 'excellent'],
    default: 'none'
  },
  special_requirements: {
    type: [String],
    default: []
  },
  
  // What to bring
  what_to_bring: {
    type: [String],
    default: []
  },
  
  // Best time to visit
  best_months: {
    type: [String],
    enum: ['January', 'February', 'March', 'April', 'May', 'June', 
           'July', 'August', 'September', 'October', 'November', 'December']
  },
  
  // Availability
  available_dates: [{
    start_date: {
      type: Date,
      required: true
    },
    end_date: {
      type: Date,
      required: true
    },
    is_booked: {
      type: Boolean,
      default: false
    },
    available_slots: {
      type: Number,
      default: 1
    }
  }],
  
  // Media
  images: {
    type: [String],
    default: []
  },
  cover_image: {
    type: String
  },
  video_url: {
    type: String
  },
  
  // Status and statistics
  is_active: {
    type: Boolean,
    default: true
  },
  is_featured: {
    type: Boolean,
    default: false
  },
  total_bookings: {
    type: Number,
    default: 0
  },
  average_rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  total_reviews: {
    type: Number,
    default: 0
  },
  
  // Cancellation policy
  cancellation_policy: {
    type: String,
    default: 'Standard cancellation policy applies'
  },
  refund_policy: {
    type: String,
    default: 'Refunds based on cancellation timing'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
tripPackageSchema.index({ tour_guide_id: 1, is_active: 1 });
tripPackageSchema.index({ destination: 1, tour_type: 1 });
tripPackageSchema.index({ price_per_person: 1 });
tripPackageSchema.index({ average_rating: -1, total_reviews: -1 });
tripPackageSchema.index({ is_featured: 1, is_active: 1 });

// Virtual for duration text
tripPackageSchema.virtual('duration_text').get(function() {
  if (this.duration.days === 1 && this.duration.nights === 0) {
    return '1 Day Trip';
  }
  return `${this.duration.days} Day${this.duration.days > 1 ? 's' : ''}, ${this.duration.nights} Night${this.duration.nights > 1 ? 's' : ''}`;
});

// Method to calculate price with group discount
tripPackageSchema.methods.calculatePrice = function(numberOfPeople) {
  let price = this.price_per_person * numberOfPeople;
  
  if (numberOfPeople >= this.group_discount.min_people && this.group_discount.discount_percentage > 0) {
    const discount = price * (this.group_discount.discount_percentage / 100);
    price -= discount;
  }
  
  return price;
};

// Method to check availability for date range
tripPackageSchema.methods.checkAvailability = function(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const available = this.available_dates.find(slot => {
    const slotStart = new Date(slot.start_date);
    const slotEnd = new Date(slot.end_date);
    
    return slotStart <= start && slotEnd >= end && !slot.is_booked && slot.available_slots > 0;
  });
  
  return available !== undefined;
};

// Static method to search packages
tripPackageSchema.statics.searchPackages = async function(filters = {}) {
  const query = { is_active: true };
  
  if (filters.destination) {
    query.destination = new RegExp(filters.destination, 'i');
  }
  
  if (filters.tour_type) {
    query.tour_type = filters.tour_type;
  }
  
  if (filters.min_price || filters.max_price) {
    query.price_per_person = {};
    if (filters.min_price) query.price_per_person.$gte = parseFloat(filters.min_price);
    if (filters.max_price) query.price_per_person.$lte = parseFloat(filters.max_price);
  }
  
  if (filters.max_days) {
    query['duration.days'] = { $lte: parseInt(filters.max_days) };
  }
  
  if (filters.min_rating) {
    query.average_rating = { $gte: parseFloat(filters.min_rating) };
  }
  
  return this.find(query)
    .populate('tour_guide_id', 'name profile_picture roles average_rating')
    .sort(filters.sort || { createdAt: -1 });
};

const TripPackage = mongoose.model('TripPackage', tripPackageSchema);

export default TripPackage;