// models/RoomBooking.js
// UPDATED: support manager approval, extended statuses, check-in/out fields, and history trail

import mongoose from "mongoose";

// NEW: lightweight embedded history entries for auditing manager actions
const bookingHistorySchema = new mongoose.Schema(
  {
    at: { type: Date, default: Date.now }, // NEW
    by: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // NEW (who did the action)
    action: { type: String }, // NEW (e.g. "status:pending->confirmed")
    note: { type: String },   // NEW (reason/extra info, e.g. rejection reason)
  },
  { _id: false }
);

const roomBookingSchema = new mongoose.Schema(
  {
    // --- relations / identity ---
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
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // the person (tour guide) booking the room
    },

    // --- room snapshot (for convenience at booking time) ---
    room_type: { type: String, required: true },
    description: { type: String },
    price_per_night: { type: Number },
    capacity: { type: Number },
    amenities: { type: [String], default: [] },

    // --- dates/amounts ---
    booking_date: {
      type: Date,
      default: Date.now, // when booking was created (createdAt also exists via timestamps)
    },
    start_date: {
      type: Date,
      required: true, // check-in date
    },
    end_date: {
      type: Date,
      required: true, // check-out date
    },
    total_amount: {
      type: Number,
      required: true,
    },

    // --- lifecycle statuses ---
    // UPDATED: expanded set of statuses to support manager flow + stay lifecycle
    status: {
      type: String,
      enum: [
        "pending",     // NEW default when tour guide books
        "confirmed",   // approved by manager
        "rejected",    // rejected by manager
        "cancelled",   // cancelled after creation (by guide/manager/policy)
        "checked_in",  // guest has checked in
        "checked_out", // guest has checked out
        "no_show"      // guest never arrived
      ],
      default: "pending", // UPDATED (was "confirmed")
      index: true,
    },

    // UPDATED: keep your existing values and also allow "refunded" (optional)
    payment_status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },

    // --- manager action fields (NEW) ---
    manager_response: { type: String }, // NEW (reason for rejection or note at approval)
    check_in_time: { type: Date },      // NEW
    check_out_time: { type: Date },     // NEW

    // --- audit trail (NEW) ---
    history: { type: [bookingHistorySchema], default: [] }, // NEW
  },
  { timestamps: true }
);

// NEW: basic sanity validator for date range
roomBookingSchema.path("end_date").validate(function (value) {
  if (!this.start_date || !value) return true;
  return value >= this.start_date;
}, "end_date must be on/after start_date");

// NEW: helpful index for manager’s dashboard listings
roomBookingSchema.index({ manager_id: 1, start_date: 1 });

const RoomBooking = mongoose.model("RoomBooking", roomBookingSchema);

export default RoomBooking;
