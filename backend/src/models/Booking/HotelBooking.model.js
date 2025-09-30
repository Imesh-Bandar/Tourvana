import mongoose from "mongoose";

const hotelBookingSchema = new mongoose.Schema(
  {
    hotel_manager_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    tourist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    check_in_date: {
      type: Date,
      required: true
    },
    check_out_date: {
      type: Date,
      required: true
    },
    room_type: {
      type: String,
      required: true,
      enum: ["single", "double", "suite", "deluxe"]
    },
    number_of_guests: {
      type: Number,
      required: true,
      min: 1
    },
    contact_number: {
      type: String,
      required: true,
      trim: true
    },
    special_requests: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled", "checked_in", "checked_out"],
      default: "pending"
    },
    total_amount: {
      type: mongoose.Schema.Types.Decimal128,
      get: (v) => v ? parseFloat(v.toString()) : 0,
      set: (v) => v ? parseFloat(v).toFixed(2) : 0
    },
    payment_status: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending"
    },
    rejection_reason: {
      type: String,
      default: ""
    },
    cancelled_by: {
      type: String,
      enum: ["tourist", "hotel", "admin", ""],
      default: ""
    },
    cancelled_at: {
      type: Date
    }
  },
  { 
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

// Indexes
hotelBookingSchema.index({ hotel_manager_id: 1, status: 1 });
hotelBookingSchema.index({ tourist_id: 1, status: 1 });
hotelBookingSchema.index({ check_in_date: 1 });

const HotelBooking = mongoose.model("hotel_bookings", hotelBookingSchema);

export default HotelBooking;