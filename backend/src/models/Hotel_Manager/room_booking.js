import mongoose from "mongoose";
import { locationSchema } from '../Location/Location.model.js';

// RoomBooking Schema
const roomBookingSchema = new mongoose.Schema(
  {
    room_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    manager_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    room_type: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    price_per_night: {
      type: Number,
    },
    capacity: {
      type: Number,
    },
    amenities: {
      type: [String],
      default: [],
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,  // The person booking the room
    },
    booking_date: {
      type: Date,
      default: Date.now, // Date of booking
    },
    start_date: {
      type: Date,
      required: true,  // Check-in date
    },
    end_date: {
      type: Date,
      required: true,  // Check-out date
    },
    total_amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      get: (v) => parseFloat(v.toString()),
      set: (v) => parseFloat(v).toFixed(2)
    },
    status: {
      type: String,
      enum: ["confirmed", "pending", "cancelled"],
      default: "confirmed",
    },
    payment_status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "refunded", "partially_refunded"],
      default: "pending",
    },
    
    // Payment Integration
    payment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "payments",
      index: true
    },
    stripe_payment_intent_id: {
      type: String,
      index: true
    },
    
    // Guest Information
    guest_details: {
      name: String,
      email: String,
      phone: String,
      id_number: String,
      nationality: String
    },
    
    // Special Requests
    special_requests: {
      type: String,
      trim: true
    },
  },
  { 
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

const RoomBooking = mongoose.model("RoomBooking", roomBookingSchema);

export default RoomBooking;
