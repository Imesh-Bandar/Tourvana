import mongoose from 'mongoose';

/**
 * Hotel Room Booking Model
 * Handles hotel room and package bookings
 */
const hotelRoomBookingSchema = new mongoose.Schema({
  booking_number: {
    type: String,
    unique: true,
    default: function () {
      return 'HTL' + Date.now() + Math.floor(Math.random() * 1000);
    }
  },
  confirmation_code: {
    type: String,
    unique: true,
    default: function () {
      return 'CONF' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100);
    }
  },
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
  booking_type: {
    type: String,
    enum: ['room', 'package'],
    default: 'room'
  },
  rooms: [{
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true
    },
    room_type: String,
    number_of_rooms: {
      type: Number,
      default: 1,
      min: 1
    },
    price_per_night: Number,
    amenities_requested: [String]
  }],
  package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Package'
  },
  package_name: String,
  package_type: String,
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
    id_type: String,
    id_number: String,
    special_requirements: String
  }],
  primary_guest: {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    nationality: String,
    id_type: String,
    id_number: String
  },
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
  room_charges: {
    type: Number,
    required: true,
    default: 0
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
    required: true
  },
  advance_payment: {
    type: Number,
    default: 0
  },
  payment_status: {
    type: String,
    enum: ['pending', 'advance_paid', 'fully_paid', 'refunded'],
    default: 'pending'
  },
  payment_method: {
    type: String,
    enum: ['card', 'cash', 'bank_transfer', 'online'],
    default: 'online'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'checked_in', 'checked_out'],
    default: 'pending'
  },
  manager_response: {
    type: String,
    default: ''
  },
  response_date: {
    type: Date
  },
  confirmed_at: {
    type: Date
  },
  actual_check_in: {
    type: Date
  },
  actual_check_out: {
    type: Date
  },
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
  },
  additional_services: [{
    service_name: String,
    service_charge: Number,
    date_used: Date
  }],
  cancelled_at: {
    type: Date
  },
  cancellation_reason: {
    type: String
  },
  cancelled_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellation_charges: {
    type: Number,
    default: 0
  },
  refund_amount: {
    type: Number,
    default: 0
  },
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
  }
}, {
  timestamps: true
});

// Indexes
hotelRoomBookingSchema.index({ tourist_id: 1 });
hotelRoomBookingSchema.index({ hotel_manager_id: 1 });
hotelRoomBookingSchema.index({ booking_number: 1 });
hotelRoomBookingSchema.index({ check_in_date: 1 });
hotelRoomBookingSchema.index({ status: 1 });

// Method to calculate total amount
hotelRoomBookingSchema.methods.calculateTotal = function () {
  this.total_amount = this.room_charges +
    this.service_charges +
    this.tax +
    this.extra_charges +
    this.early_checkin_fee +
    this.late_checkout_fee -
    this.discount;

  // Add additional services
  if (this.additional_services && this.additional_services.length > 0) {
    const additionalTotal = this.additional_services.reduce((sum, service) => {
      return sum + (service.service_charge || 0);
    }, 0);
    this.total_amount += additionalTotal;
  }

  return this.total_amount;
};

// Method to check if booking can be cancelled
hotelRoomBookingSchema.methods.canBeCancelled = function () {
  if (['cancelled', 'checked_out'].includes(this.status)) {
    return false;
  }

  // Check if check-in is more than 24 hours away
  const checkInDate = new Date(this.check_in_date);
  const now = new Date();
  const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60);

  return hoursUntilCheckIn > 24;
};

// Method to calculate cancellation charges
hotelRoomBookingSchema.methods.calculateCancellationCharges = function () {
  const now = new Date();
  const checkInDate = new Date(this.check_in_date);
  const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60);

  if (hoursUntilCheckIn > 168) { // More than 7 days
    return 0;
  } else if (hoursUntilCheckIn > 72) { // 3-7 days
    return this.total_amount * 0.25;
  } else if (hoursUntilCheckIn > 24) { // 1-3 days
    return this.total_amount * 0.50;
  } else { // Less than 24 hours
    return this.total_amount * 0.75;
  }
};

// Method to calculate refund amount
hotelRoomBookingSchema.methods.calculateRefund = function () {
  const cancellationCharges = this.calculateCancellationCharges();
  return Math.max(0, this.total_amount - cancellationCharges);
};

// Method to check if early check-in is possible
hotelRoomBookingSchema.methods.canCheckInEarly = function () {
  const checkInDate = new Date(this.check_in_date);
  const now = new Date();

  // Can check in up to 4 hours early on the same day
  return now.toDateString() === checkInDate.toDateString() &&
    now.getHours() >= (checkInDate.getHours() - 4);
};

// Method to check if late check-out is possible
hotelRoomBookingSchema.methods.canCheckOutLate = function () {
  const checkOutDate = new Date(this.check_out_date);
  const now = new Date();

  // Can check out up to 2 hours late on the same day
  return now.toDateString() === checkOutDate.toDateString() &&
    now.getHours() <= (checkOutDate.getHours() + 2);
};

export default mongoose.model('HotelRoomBooking', hotelRoomBookingSchema);