import mongoose from 'mongoose';

/**
 * Food Menu Item Schema
 * For food providers to create and manage their menu items
 */
const foodMenuItemSchema = new mongoose.Schema({
  provider_id: {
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
  price: {
    type: Number,
    required: true,
    min: 0
  },
  discounted_price: {
    type: Number,
    min: 0
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  cuisine_type: {
    type: String,
    trim: true
  },
  preparation_time: {
    type: Number, // Minutes
    min: 0
  },
  calories: {
    type: Number,
    min: 0
  },
  ingredients: {
    type: [String],
    default: []
  },
  allergens: {
    type: [String],
    default: []
  },
  dietary_info: {
    type: [String], // vegetarian, vegan, gluten-free, etc.
    default: []
  },
  spice_level: {
    type: String,
    enum: ['none', 'mild', 'medium', 'hot', 'very_hot'],
    default: 'none'
  },
  image_url: {
    type: String
  },
  is_available: {
    type: Boolean,
    default: true
  },
  is_featured: {
    type: Boolean,
    default: false
  },
  is_popular: {
    type: Boolean,
    default: false
  },
  can_customize: {
    type: Boolean,
    default: false
  },
  customization_options: [{
    name: String,
    options: [{
      name: String,
      price_adjustment: Number,
      default: Boolean
    }]
  }],
  serving_size: {
    type: String
  },
  reviews: {
    average_rating: {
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
  tags: {
    type: [String],
    default: []
  },
  seasonal: {
    type: Boolean,
    default: false
  },
  seasonal_period: {
    start_date: Date,
    end_date: Date
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
foodMenuItemSchema.index({ provider_id: 1 });
foodMenuItemSchema.index({ category: 1 });
foodMenuItemSchema.index({ cuisine_type: 1 });
foodMenuItemSchema.index({ price: 1 });
foodMenuItemSchema.index({ is_available: 1 });
foodMenuItemSchema.index({ is_featured: 1 });
foodMenuItemSchema.index({ 'reviews.average_rating': -1 });
foodMenuItemSchema.index({ dietary_info: 1 });

export default mongoose.model('FoodMenuItem', foodMenuItemSchema);
