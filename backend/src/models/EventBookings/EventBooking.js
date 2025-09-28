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
    // Payment integration
    payment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment"
    },
    payment_status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },
    total_amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      get: (v) => parseFloat(v.toString()),
      set: (v) => parseFloat(v).toFixed(2)
    },
    // Location information
    location: {
      coordinates: {
        latitude: Number,
        longitude: Number
      },
      address: String,
      meeting_point: String
    },
    booking_date: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
