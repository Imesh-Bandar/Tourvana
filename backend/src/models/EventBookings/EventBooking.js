import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    event_id: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    // Payment information
    payment_status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending"
    },
    payment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      index: true
    },
    payment_method: {
      type: String,
      enum: ["card", "cash", "digital_wallet"],
      default: "card"
    },
    stripe_payment_intent_id: String,
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      get: (v) => parseFloat(v.toString()),
      set: (v) => parseFloat(v).toFixed(2)
    },
    // Event location details
    event_location: {
      venue_name: String,
      address: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      place_id: String,
      formatted_address: String
    },
    // User location (for travel distance calculation)
    user_location: {
      address: String,
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    },
    // Booking details
    number_of_tickets: {
      type: Number,
      default: 1,
      min: 1
    },
    booking_date: {
      type: Date,
      default: Date.now
    },
    special_requirements: String
  },
  { timestamps: true, toJSON: { getters: true } }
);

export default mongoose.model("Booking", bookingSchema);
