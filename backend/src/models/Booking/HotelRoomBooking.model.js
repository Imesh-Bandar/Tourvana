import mongoose from 'mongoose';

const HotelRoomBookingSchema = new mongoose.Schema({
  // Booking identification
  booking_id: {
    type: String,
    unique: true,
    required: true
  },
  
  // User relationships
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  hotel_manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Room details
  rooms: [{
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true
    },
    room_type: String,
    price_per_night: Number,
    number_of_rooms: {
      type: Number,
      default: 1,
      min: 1
    }
  }],
  
  // Stay details
  check_in_date: {
    type: Date,
    required: true
  },
  check_out_date: {
    type: Date,
    required: true
  },
  number_of_nights: {
    type: Number,
    required: true
  },
  number_of_guests: {
    type: Number,
    required: true,
    min: 1
  },
  
  // Guest information
  guests: [{
    name: { type: String, required: true },
    age: { type: Number, min: 0 },
    id_type: { type: String, enum: ['passport', 'national_id', 'driving_license'] },
    id_number: String,
    special_requirements: { type: String, default: '' }
  }],
  
  // Contact information
  contact_name: {
    type: String,
    required: true
  },
  contact_email: {
    type: String,
    required: true
  },
  contact_phone: {
    type: String,
    required: true
  },
  
  // Pricing
  subtotal: {
    type: Number,
    required: true
  },
  tax_amount: {
    type: Number,
    default: 0
  },
  service_charge: {
    type: Number,
    default: 0
  },
  total_amount: {
    type: Number,
    required: true
  },
  
  // Booking status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'],
    default: 'pending'
  },
  
  // Special requirements
  special_requests: {
    type: String,
    default: ''
  },
  room_preferences: {
    type: [String],
    default: []
  },
  
  // Manager response
  manager_response: {
    type: String,
    default: ''
  },
  
  // Timestamps
  confirmed_at: Date,
  checked_in_at: Date,
  checked_out_at: Date,
  cancelled_at: Date,
  cancellation_reason: String,
  
  // Payment details
  payment_status: {
    type: String,
    enum: ['pending', 'paid', 'partial', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer'],
    default: 'card'
  },
  advance_payment: {
    type: Number,
    default: 0
  },
  
  // Additional services
  additional_services: [{
    service_name: String,
    service_cost: Number,
    quantity: { type: Number, default: 1 }
  }],
  
  // Rating and review
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: String,
  review_date: Date,
  
  // Check-in/out details
  early_checkin_requested: {
    type: Boolean,
    default: false
  },
  late_checkout_requested: {
    type: Boolean,
    default: false
  },
  early_checkin_fee: {
    type: Number,
    default: 0
  },
  late_checkout_fee: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
HotelRoomBookingSchema.index({ tourist_id: 1, createdAt: -1 });
HotelRoomBookingSchema.index({ hotel_manager_id: 1, createdAt: -1 });
HotelRoomBookingSchema.index({ booking_id: 1 });
HotelRoomBookingSchema.index({ status: 1, check_in_date: 1 });
HotelRoomBookingSchema.index({ 'rooms.room_id': 1, check_in_date: 1, check_out_date: 1 });

// Generate unique booking ID
HotelRoomBookingSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.models.HotelRoomBooking.countDocuments();
    this.booking_id = `HB${Date.now()}${String(count + 1).padStart(4, '0')}`;
    
    // Calculate number of nights
    const checkIn = new Date(this.check_in_date);
    const checkOut = new Date(this.check_out_date);
    this.number_of_nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  }
  next();
});

// Virtual for tourist details
HotelRoomBookingSchema.virtual('tourist', {
  ref: 'User',
  localField: 'tourist_id',
  foreignField: '_id',
  justOne: true
});

// Virtual for hotel manager details
HotelRoomBookingSchema.virtual('hotel_manager', {
  ref: 'User',
  localField: 'hotel_manager_id',
  foreignField: '_id',
  justOne: true
});

// Method to calculate total amount
HotelRoomBookingSchema.methods.calculateTotal = function() {
  let subtotal = 0;
  
  // Calculate room costs
  this.rooms.forEach(room => {
    subtotal += room.price_per_night * room.number_of_rooms * this.number_of_nights;
  });
  
  // Add additional services
  this.additional_services.forEach(service => {
    subtotal += service.service_cost * service.quantity;
  });
  
  // Add early check-in and late checkout fees
  subtotal += this.early_checkin_fee + this.late_checkout_fee;
  
  const tax = subtotal * 0.12; // 12% tax
  const serviceCharge = subtotal * 0.05; // 5% service charge
  const total = subtotal + tax + serviceCharge;
  
  this.subtotal = subtotal;
  this.tax_amount = tax;
  this.service_charge = serviceCharge;
  this.total_amount = total;
  
  return total;
};

// Method to check if booking can be cancelled
HotelRoomBookingSchema.methods.canBeCancelled = function() {
  if (!['pending', 'confirmed'].includes(this.status)) return false;
  
  const checkInDate = new Date(this.check_in_date);
  const now = new Date();
  const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60);
  
  return hoursUntilCheckIn > 24; // Can cancel up to 24 hours before check-in
};

// Method to check if early check-in is possible
HotelRoomBookingSchema.methods.canCheckInEarly = function() {
  const checkInDate = new Date(this.check_in_date);
  const now = new Date();
  
  // Can check in early on the same day
  return checkInDate.toDateString() === now.toDateString() && 
         now.getHours() >= 6 && // After 6 AM
         this.status === 'confirmed';
};

// Method to check if late checkout is possible
HotelRoomBookingSchema.methods.canCheckOutLate = function() {
  const checkOutDate = new Date(this.check_out_date);
  const now = new Date();
  
  // Can check out late on the same day
  return checkOutDate.toDateString() === now.toDateString() && 
         now.getHours() <= 18 && // Before 6 PM
         this.status === 'checked_in';
};

const HotelRoomBooking = mongoose.model('HotelRoomBooking', HotelRoomBookingSchema);

export default HotelRoomBooking;