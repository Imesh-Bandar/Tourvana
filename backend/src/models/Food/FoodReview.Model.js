import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    tourist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service_type: {
      type: String,
      enum: ["food", "guide", "accommodation"], // can expand
      required: true,
    },
    service_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "service_type", // dynamic reference
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: {
      type: String,
      trim: true,
    },
    is_verified: {
      type: Boolean,
      default: false,
    },
    images: [
      {
        type: String, // URLs for uploaded images
      },
    ],
    tourist_name: {
      type: String,
      required: true,
      trim: true,
    },
    service_title: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const Review = mongoose.model("reviews", reviewSchema);
export default Review;
