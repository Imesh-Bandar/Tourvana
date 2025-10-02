import mongoose from 'mongoose';

/**
 * Hotel Room Schema
 * Defines the structure for hotel rooms
 */
const HotelRoomSchema = new mongoose.Schema({
  hotel_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  room_type: {
    type: String,
    required: true,
    enum: ['single', 'double', 'twin', 'triple', 'quad', 'king', 'queen', 'suite', 'deluxe', 'presidential', 'penthouse', 'family', 'connecting', 'accessible', 'standard', 'executive']
  },
  room_name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price_per_night: {
    type: Number,
    required: true,
    min: 0
  },
  discounted_price: {
    type: Number,
    min: 0
  },
  capacity: {
    adults: {
      type: Number,
      required: true,
      default: 2,
      min: 1
    },
    children: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  beds: {
    single_beds: {
      type: Number,
      default: 0
    },
    double_beds: {
      type: Number,
      default: 0
    },
    king_beds: {
      type: Number,
      default: 0
    },
    queen_beds: {
      type: Number,
      default: 0
    }
  },
  room_size: {
    type: Number, // Size in square feet/meters
    min: 0
  },
  size_unit: {
    type: String,
    enum: ['sqft', 'sqm'],
    default: 'sqft'
  },
  amenities: [{
    type: String
  }],
  images: [{
    type: String, // URLs to images
  }],
  cover_image: {
    type: String,
    default: ''
  },
  is_available: {
    type: Boolean,
    default: true
  },
  is_featured: {
    type: Boolean,
    default: false
  },
  max_rooms_available: {
    type: Number,
    required: true,
    min: 1
  },
  currently_booked: {
    type: Number,
    default: 0
  },
  view_type: {
    type: String,
    enum: ['ocean', 'garden', 'mountain', 'city', 'pool', 'beach', 'lake', 'river', 'forest', 'none'],
    default: 'none'
  },
  floor_level: {
    type: Number
  },
  has_balcony: {
    type: Boolean,
    default: false
  },
  has_kitchen: {
    type: Boolean,
    default: false
  },
  has_private_bathroom: {
    type: Boolean,
    default: true
  },
  has_workspace: {
    type: Boolean,
    default: false
  },
  is_smoking_allowed: {
    type: Boolean,
    default: false
  },
  is_pet_friendly: {
    type: Boolean,
    default: false
  },
  has_free_cancellation: {
    type: Boolean,
    default: false
  },
  cancellation_policy: {
    type: String,
    default: '24 hours before check-in'
  },
  check_in_time: {
    type: String,
    default: '14:00'
  },
  check_out_time: {
    type: String,
    default: '12:00'
  },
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
  seasonal_pricing: [{
    season_name: String,
    start_date: Date,
    end_date: Date,
    price_multiplier: {
      type: Number,
      default: 1
    }
  }],
  special_offers: [{
    offer_name: String,
    description: String,
    discount_percentage: Number,
    valid_from: Date,
    valid_to: Date,
    is_active: {
      type: Boolean,
      default: true
    }
  }]
}, {
  timestamps: true
});

// Indexes for efficient queries
HotelRoomSchema.index({ hotel_id: 1 });
HotelRoomSchema.index({ room_type: 1 });
HotelRoomSchema.index({ price_per_night: 1 });
HotelRoomSchema.index({ is_available: 1 });
HotelRoomSchema.index({ is_featured: 1 });
HotelRoomSchema.index({ 'rating.average': -1 });

// Calculate availability
HotelRoomSchema.methods.isAvailableForDates = async function(checkIn, checkOut) {
  // Implementation would check against bookings
  return this.max_rooms_available > this.currently_booked;
};

// Calculate price for stay
HotelRoomSchema.methods.calculatePriceForStay = function(checkIn, checkOut, numGuests) {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  
  // Calculate nights
  const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
  const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  // Use discounted price if available, otherwise use regular price
  const pricePerNight = this.discounted_price || this.price_per_night;
  
  return {
    nights,
    pricePerNight,
    totalPrice: nights * pricePerNight,
  };
};

export default mongoose.model('HotelRoom', HotelRoomSchema);
```
