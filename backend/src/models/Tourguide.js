import mongoose from "mongoose";

const tourGuideSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  languages: { type: [String], default: [] },
  experience: { type: Number, default: 0 },
  availability: { type: Boolean, default: true },
  bio: { type: String },
  active: { type: Boolean, default: true }, // deactivate instead of delete
  bookings: [
    {
      user: { type: String }, // booked by user
      date: { type: Date },
      status: { type: String, default: "pending" }, // pending, confirmed, canceled
    }
  ],
}, { timestamps: true });

const TourGuide = mongoose.model("TourGuide", tourGuideSchema);
export default TourGuide;
