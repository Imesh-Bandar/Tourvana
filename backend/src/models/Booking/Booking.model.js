import mongoose from 'mongoose';

/**
 * Helper function to get or create model
 * Prevents OverwriteModelError during hot-reload
 */
const getModel = (modelName, schema) => {
  if (mongoose.models[modelName]) {
    return mongoose.models[modelName];
  }
  return mongoose.model(modelName, schema);
};

/**
 * Food Order Schema
 */
const foodOrderSchema = new mongoose.Schema({
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  items: [{
    menu_item_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodMenu',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    special_instructions: {
      type: String,
      default: ''
    }
  }],
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  delivery_address: {
    type: String,
    required: true
  },
  delivery_date: {
    type: Date,
    required: true
  },
  delivery_time: {
    type: String,
    required: true
  },
  payment_method: {
    type: String,
    enum: ['cash_on_delivery', 'card', 'online', 'pending'],
    default: 'cash_on_delivery'
  },
  special_instructions: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending',
    index: true
  },
  order_date: {
    type: Date,
    default: Date.now
  },
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
foodOrderSchema.index({ customer_id: 1, order_date: -1 });
foodOrderSchema.index({ provider_id: 1, status: 1 });

const FoodOrder = getModel('FoodOrder', foodOrderSchema);

/**
 * Event Booking Schema
 */
const eventBookingSchema = new mongoose.Schema({
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  number_of_tickets: {
    type: Number,
    required: true,
    min: 1
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  attendee_details: [{
    name: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    phone: {
      type: String
    },
    age: {
      type: Number
    }
  }],
  payment_method: {
    type: String,
    enum: ['card', 'online', 'cash', 'pending'],
    default: 'pending'
  },
  special_requests: {
    type: String,
    default: ''
  },
  booking_status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'completed', 'pending'],
    default: 'confirmed',
    index: true
  },
  booking_date: {
    type: Date,
    default: Date.now
  },
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
eventBookingSchema.index({ customer_id: 1, booking_date: -1 });
eventBookingSchema.index({ event_id: 1, booking_status: 1 });

const EventBooking = getModel('EventBooking', eventBookingSchema);

/**
 * Room Booking Schema
 */
const roomBookingSchema = new mongoose.Schema({
  room_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HotelRoom',
    required: true,
    index: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  check_in_date: {
    type: Date,
    required: true,
    index: true
  },
  check_out_date: {
    type: Date,
    required: true,
    index: true
  },
  number_of_guests: {
    type: Number,
    required: true,
    min: 1
  },
  number_of_nights: {
    type: Number,
    required: true,
    min: 1
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  guest_details: [{
    name: {
      type: String,
      required: true
    },
    email: {
      type: String
    },
    phone: {
      type: String
    },
    id_type: {
      type: String
    },
    id_number: {
      type: String
    }
  }],
  payment_method: {
    type: String,
    enum: ['card', 'online', 'cash', 'pending'],
    default: 'pending'
  },
  special_requests: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['confirmed', 'checked_in', 'checked_out', 'cancelled', 'pending'],
    default: 'confirmed',
    index: true
  },
  booking_date: {
    type: Date,
    default: Date.now
  },
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for date range queries
roomBookingSchema.index({ room_id: 1, check_in_date: 1, check_out_date: 1 });
roomBookingSchema.index({ customer_id: 1, booking_date: -1 });
roomBookingSchema.index({ room_id: 1, status: 1 });

const RoomBooking = getModel('RoomBooking', roomBookingSchema);

/**
 * Tour Guide Booking Schema (General Booking)
 */
const bookingSchema = new mongoose.Schema({
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  service_provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  service_type: {
    type: String,
    enum: ['tour_guide', 'vehicle_rental', 'other'],
    default: 'tour_guide',
    index: true
  },
  booking_date: {
    type: Date,
    required: true,
    index: true
  },
  start_time: {
    type: String,
    required: true
  },
  end_time: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  number_of_people: {
    type: Number,
    required: true,
    min: 1
  },
  tour_type: {
    type: String,
    enum: ['general', 'adventure', 'cultural', 'wildlife', 'historical', 'custom'],
    default: 'general'
  },
  duration_hours: {
    type: Number,
    required: true,
    min: 0
  },
  hourly_rate: {
    type: Number,
    required: true,
    min: 0
  },
  total_amount: {
    type: Number,
    required: true,
    min: 0
  },
  special_requests: {
    type: String,
    default: ''
  },
  payment_method: {
    type: String,
    enum: ['card', 'online', 'cash', 'pending'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['confirmed', 'in_progress', 'completed', 'cancelled', 'pending'],
    default: 'confirmed',
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  cancellation_reason: {
    type: String
  },
  cancelled_at: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
bookingSchema.index({ customer_id: 1, booking_date: -1 });
bookingSchema.index({ service_provider_id: 1, booking_date: 1, status: 1 });
bookingSchema.index({ service_provider_id: 1, start_time: 1, end_time: 1 });

const Booking = getModel('Booking', bookingSchema);

/**
 * Export all models
 */
export { FoodOrder, EventBooking, RoomBooking, Booking };
export default { FoodOrder, EventBooking, RoomBooking, Booking };