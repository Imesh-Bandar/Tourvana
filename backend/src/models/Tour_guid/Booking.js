import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  tourGuide: { type: mongoose.Schema.Types.ObjectId, ref: "TourGuide", required: true },
  tourist: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tourDate: { type: Date, required: true },
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
  paymentStatus: { type: String, enum: ["unpaid", "paid"], default: "unpaid" },
  createdAt: { type: Date, default: Date.now }
});

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
