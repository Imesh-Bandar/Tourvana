import mongoose from "mongoose";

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
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["confirmed", "pending", "cancelled"],
      default: "confirmed",
    },
    payment_status: {
      type: String,
      enum: ["completed", "pending", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const RoomBooking = mongoose.model("RoomBooking", roomBookingSchema);

export default RoomBooking;
