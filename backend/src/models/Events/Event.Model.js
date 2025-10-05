import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    manager_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    location: { type: String, required: true, trim: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    event_date: { type: Date, required: true },
    start_time: { type: Date, required: true },
    end_time: { type: Date, required: true },
    price: { type: Number, required: true },
    capacity: { type: Number, required: true },
    registered_count: { type: Number, default: 0 },
    category: { type: String, required: true },
    image_url: { type: String },
    is_featured: { type: Boolean, default: false },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Check if the model already exists before creating a new one
export default mongoose.models.Event || mongoose.model("Event", eventSchema);
