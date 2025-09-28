import mongoose from "mongoose";
import { locationSchema } from '../Location/Location.model.js';

const bookingSchema = new mongoose.Schema(
  {
    event_id: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    
    // Booking Details
    booking_date: {
      type: Date,
      default: Date.now
    },
    number_of_attendees: {
      type: Number,
      required: true,
      min: 1
    },
    total_amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      get: (v) => parseFloat(v.toString()),
      set: (v) => parseFloat(v).toFixed(2)
    },
    
    // Status Management
    status: {
      type: String,
      enum: ["pending", "confirmed", "approved", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    
    // Payment Integration
    payment_status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "refunded", "partially_refunded"],
      default: "pending"
    },
    payment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "payments",
      index: true
    },
    stripe_payment_intent_id: {
      type: String,
      index: true
    },
    
    // Location Information
    pickup_location: locationSchema,
    special_requirements: {
      type: String,
      trim: true
    },
    
    // Contact Information
    contact_details: {
      name: String,
      email: String,
      phone: String
    }
  },
  { 
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

export default mongoose.model("Booking", bookingSchema);
