// Booking Model
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  touristId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  providerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Provider',
    required: true
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  bookingDate: {
    type: Date,
    required: true
  },
  serviceDate: {
    type: Date,
    required: true
  },
  serviceTime: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  numberOfPeople: {
    type: Number,
    required: true,
    min: 1
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'refunded'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash'],
    required: true
  },
  specialRequests: {
    type: String,
    maxlength: 500
  },
  contactInfo: {
    name: String,
    email: String,
    phone: String
  },
  cancellationReason: String,
  refundAmount: Number,
  notes: String
}, {
  timestamps: true
});

// Index for efficient queries
bookingSchema.index({ touristId: 1, bookingDate: -1 });
bookingSchema.index({ providerId: 1, serviceDate: -1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);