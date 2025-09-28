import mongoose from "mongoose";

const locationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    required: true,
    default: 'Point'
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    required: true,
    index: '2dsphere' // Enable geospatial queries
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postalCode: String,
    formatted: String // Full formatted address
  }
}, { _id: false });

const operatingHoursSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  open: String, // e.g., "09:00"
  close: String, // e.g., "22:00"
  isClosed: {
    type: Boolean,
    default: false
  }
}, { _id: false });

const foodProviderSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  business_name: {
    type: String,
    required: true,
    trim: true,
    index: true // For text search
  },
  description: {
    type: String,
    required: true
  },
  cuisine_types: [{
    type: String,
    trim: true
  }],
  location: {
    type: locationSchema,
    required: true
  },
  delivery_radius: {
    type: Number, // in kilometers
    default: 10,
    min: 1,
    max: 50
  },
  operating_hours: [operatingHoursSchema],
  phone_number: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true
  },
  images: [{
    url: String,
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  features: [{
    type: String,
    enum: ['delivery', 'takeaway', 'dine-in', 'catering', 'online-ordering', 'vegetarian', 'vegan', 'halal', 'kosher']
  }],
  minimum_order: {
    type: Number,
    default: 0
  },
  delivery_fee: {
    type: Number,
    default: 0
  },
  preparation_time: {
    type: Number, // in minutes
    default: 30
  },
  is_active: {
    type: Boolean,
    default: true
  },
  is_featured: {
    type: Boolean,
    default: false
  },
  stripe_account_id: {
    type: String, // Connected Stripe account ID for payment processing
    default: null
  },
  stripe_onboarding_complete: {
    type: Boolean,
    default: false
  },
  search_tags: [{
    type: String,
    lowercase: true
  }],
  popular_items: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'food_items'
  }],
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Create text index for search functionality
foodProviderSchema.index({
  business_name: 'text',
  description: 'text',
  'cuisine_types': 'text',
  'search_tags': 'text',
  'location.address.city': 'text'
});

// Create compound index for location-based searches with filters
foodProviderSchema.index({ 'location': '2dsphere', 'is_active': 1, 'cuisine_types': 1 });

// Update the updated_at timestamp on save
foodProviderSchema.pre('save', function(next) {
  this.updated_at = Date.now();
  next();
});

// Method to check if provider delivers to a location
foodProviderSchema.methods.deliversTo = function(coordinates) {
  const earthRadiusKm = 6371;
  const [lon1, lat1] = this.location.coordinates;
  const [lon2, lat2] = coordinates;
  
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = earthRadiusKm * c;
  
  return distance <= this.delivery_radius;
};

const FoodProvider = mongoose.model('FoodProvider', foodProviderSchema);

export default FoodProvider;