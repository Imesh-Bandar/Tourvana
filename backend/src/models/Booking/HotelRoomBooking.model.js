import mongoose from 'mongoose';

/**
 * Hotel Room Booking Model
 * Handles hotel room and package bookings
 */
const hotelRoomBookingSchema = new mongoose.Schema({
  // References
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tourist ID is required']
  },
  hotel_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Hotel manager ID is required']
  },
  
  // Room or Package booking
  booking_type: {
    type: String,
    enum: ['room', 'package'],
    required: [true, 'Booking type is required']
  },
  
  // Room details (for individual room bookings)
  rooms: [{
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room'
    },
    room_type: {
      type: String,
      enum: ['single', 'double', 'suite', 'deluxe']
    },
    room_number: String,
    number_of_rooms: {
      type: Number,
      default: 1,
      min: 1
    },
    price_per_night: {
      type: Number,
      required: true
    },
    amenities_requested: {
      type: [String],
      default: []
    }
  }],
  
  // Package details (for package bookings)
  package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Package'
  },
  package_name: String,
  package_type: {
    type: String,
    enum: ['weekend', 'family', 'romantic', 'adventure', 'budget']
  },
  
  // Booking dates
  check_in_date: {
    type: Date,
    required: [true, 'Check-in date is required']
  },
  check_out_date: {
    type: Date,
    required: [true, 'Check-out date is required']
  },
  number_of_nights: {
    type: Number,
    required: true,
    min: 1
  },
  
  // Guest details
  number_of_guests: {
    type: Number,
    required: [true, 'Number of guests is required'],
    min: 1
  },
  number_of_adults: {
    type: Number,
    default: 1
  },
  number_of_children: {
    type: Number,
    default: 0
  },
  
  guests: [{
    name: {
      type: String,
      required: true
    },
    age: Number,
    id_type: {
      type: String,
      enum: ['passport', 'driving_license', 'national_id', 'other']
    },
    id_number: String
  }],
  
  // Primary guest (contact person)
  primary_guest: {
    name: {
      type: String,
      required: [true, 'Primary guest name is required']
    },
    email: {
      type: String,
      required: [true, 'Primary guest email is required']
    },
    phone: {
      type: String,
      required: [true, 'Primary guest phone is required']
    },
    address: {
      street: String,
      city: String,
      state: String,
      postal_code: String,
      country: String
    }
  },
  
  // Special requests
  special_requests: {
    type: String,
    default: ''
  },
  room_preferences: {
    type: [String],
    default: []
  },
  dietary_requirements: {
    type: [String],
    default: []
  },
  
  // Pricing
  room_charges: {
    type: Number,
    required: true,
    min: 0
  },
  service_charges: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  extra_charges: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  advance_payment: {
    type: Number,
    default: 0
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'rejected', 'no_show'],
    default: 'pending'
  },
  
  // Manager response
  manager_response: {
    type: String,
    default: ''
  },
  response_date: {
    type: Date
  },
  
  // Check-in/out tracking
  actual_check_in: {
    type: Date
  },
  actual_check_out: {
    type: Date
  },
  early_check_in: {
    type: Boolean,
    default: false
  },
  late_check_out: {
    type: Boolean,
    default: false
  },
  
  // Payment
  payment_status: {
    type: String,
    enum: ['pending', 'advance_paid', 'fully_paid', 'refunded', 'failed'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer'],
    default: 'card'
  },
  payment_date: {
    type: Date
  },
  
  // Rating and review (after checkout)
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    default: ''
  },
  review_date: {
    type: Date
  },
  
  // Booking reference
  booking_number: {
    type: String,
    unique: true
  },
  confirmation_code: {
    type: String
  },
  
  // Cancellation
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  refund_amount: {
    type: Number,
    default: 0
  },
  cancellation_charges: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
hotelRoomBookingSchema.index({ tourist_id: 1, createdAt: -1 });
hotelRoomBookingSchema.index({ hotel_manager_id: 1, createdAt: -1 });
hotelRoomBookingSchema.index({ status: 1 });
hotelRoomBookingSchema.index({ check_in_date: 1, check_out_date: 1 });
hotelRoomBookingSchema.index({ booking_number: 1 });

// Generate unique booking number and confirmation code
hotelRoomBookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    if (!this.booking_number) {
      const count = await mongoose.models.HotelRoomBooking?.countDocuments() || 0;
      this.booking_number = `HB${Date.now()}${String(count + 1).padStart(4, '0')}`;
    }
    
    if (!this.confirmation_code) {
      this.confirmation_code = `${this.booking_number}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    }
    
    // Calculate number of nights
    const checkIn = new Date(this.check_in_date);
    const checkOut = new Date(this.check_out_date);
    this.number_of_nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  }
  next();
});

// Virtual for booking reference
hotelRoomBookingSchema.virtual('booking_reference').get(function() {
  return this.booking_number || `HB${this._id.toString().slice(-8).toUpperCase()}`;
});

// Method to calculate total
hotelRoomBookingSchema.methods.calculateTotal = function() {
  this.total_amount = this.room_charges + this.service_charges + this.tax + this.extra_charges - this.discount;
  return this.total_amount;
};

// Method to check if can be cancelled
hotelRoomBookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const checkIn = new Date(this.check_in_date);
  const hoursUntilCheckIn = (checkIn - now) / (1000 * 60 * 60);
  
  return ['pending', 'confirmed'].includes(this.status) && hoursUntilCheckIn > 24;
};

// Method to calculate cancellation charges
hotelRoomBookingSchema.methods.calculateCancellationCharges = function() {
  const now = new Date();
  const checkIn = new Date(this.check_in_date);
  const daysUntilCheckIn = (checkIn - now) / (1000 * 60 * 60 * 24);
  
  if (daysUntilCheckIn > 7) {
    return 0; // Free cancellation
  } else if (daysUntilCheckIn > 3) {
    return this.total_amount * 0.25; // 25% charges
  } else if (daysUntilCheckIn > 1) {
    return this.total_amount * 0.50; // 50% charges
  } else {
    return this.total_amount; // 100% charges (no refund)
  }
};

// Method to calculate refund
hotelRoomBookingSchema.methods.calculateRefund = function() {
  const charges = this.calculateCancellationCharges();
  return this.total_amount - charges;
};

const HotelRoomBooking = mongoose.model('HotelRoomBooking', hotelRoomBookingSchema);

export default HotelRoomBooking;