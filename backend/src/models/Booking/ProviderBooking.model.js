import mongoose from 'mongoose';

const providerBookingSchema = new mongoose.Schema({
  // Tourist who made the booking
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Tourist ID is required']
  },
  
  // Provider who received the booking
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Provider ID is required']
  },
  
  // Provider type (tour_guide, food_provider, event_manager, hotel_manager)
  provider_type: {
    type: String,
    required: [true, 'Provider type is required'],
    enum: ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager']
  },
  
  // Booking details
  booking_date: {
    type: Date,
    required: [true, 'Booking date is required']
  },
  
  start_time: {
    type: String,
    required: false
  },
  
  end_time: {
    type: String,
    required: false
  },
  
  number_of_people: {
    type: Number,
    required: [true, 'Number of people is required'],
    min: 1
  },
  
  // Contact information
  contact_name: {
    type: String,
    required: [true, 'Contact name is required']
  },
  
  contact_email: {
    type: String,
    required: [true, 'Contact email is required']
  },
  
  contact_phone: {
    type: String,
    required: [true, 'Contact phone is required']
  },
  
  // Special requests/notes
  special_requests: {
    type: String,
    default: ''
  },
  
  // Location (if applicable)
  location: {
    type: String,
    default: ''
  },
  
  // Booking status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed'],
    default: 'pending'
  },
  
  // Provider response
  provider_response: {
    type: String,
    default: ''
  },
  
  response_date: {
    type: Date
  },
  
  // Pricing
  estimated_price: {
    type: Number,
    default: 0
  },
  
  final_price: {
    type: Number,
    default: 0
  },
  
  // Payment status
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  
  // Additional details for specific provider types
  service_details: {
    // For tour guides
    tour_type: String,
    tour_location: String,
    languages_required: [String],
    
    // For food providers
    meal_type: String,
    cuisine_preference: [String],
    dietary_restrictions: [String],
    delivery_address: String,
    
    // For event managers
    event_type: String,
    event_venue: String,
    event_theme: String,
    expected_guests: Number,
    
    // For hotel managers
    room_type: String,
    check_in_date: Date,
    check_out_date: Date,
    number_of_rooms: Number,
    room_preferences: [String]
  },
  
  // Notification tracking
  notification_sent: {
    type: Boolean,
    default: false
  },
  
  notification_read: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
providerBookingSchema.index({ tourist_id: 1 });
providerBookingSchema.index({ provider_id: 1 });
providerBookingSchema.index({ status: 1 });
providerBookingSchema.index({ booking_date: 1 });
providerBookingSchema.index({ provider_type: 1 });

// Virtual for booking reference number
providerBookingSchema.virtual('booking_reference').get(function() {
  return `BK${this._id.toString().slice(-8).toUpperCase()}`;
});

// Method to check if booking can be cancelled
providerBookingSchema.methods.canBeCancelled = function() {
  return ['pending', 'approved'].includes(this.status) && 
         new Date(this.booking_date) > new Date();
};

// Method to check if booking can be approved/rejected
providerBookingSchema.methods.canBeModifiedByProvider = function() {
  return this.status === 'pending';
};

const ProviderBooking = mongoose.model('ProviderBooking', providerBookingSchema);

export default ProviderBooking;