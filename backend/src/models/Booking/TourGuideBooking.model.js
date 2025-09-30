import mongoose from "mongoose";

const tourGuideBookingSchema = new mongoose.Schema(
  {
    tour_guide_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    tourist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    booking_date: {
      type: Date,
      required: true
    },
    booking_time: {
      type: String,
      required: true
    },
    number_of_people: {
      type: Number,
      required: true,
      min: 1
    },
    duration_hours: {
      type: Number,
      required: true,
      min: 1
    },
    location: {
      type: String,
      required: true,
      trim: true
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
      enum: ["pending", "approved", "rejected", "cancelled", "completed"],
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
      enum: ["tourist", "guide", "admin", ""],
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

// Index for faster queries
tourGuideBookingSchema.index({ tour_guide_id: 1, status: 1 });
tourGuideBookingSchema.index({ tourist_id: 1, status: 1 });
tourGuideBookingSchema.index({ booking_date: 1 });

const TourGuideBooking = mongoose.model("tour_guide_bookings", tourGuideBookingSchema);

export default TourGuideBooking;