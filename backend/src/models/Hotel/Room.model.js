import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
    {
        hotel_manager_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        room_type: {
            type: String,
            required: true,
            trim: true
        },
        room_number: {
            type: String,
            trim: true
        },
        price_per_night: {
            type: Number,
            required: true
        },
        capacity: {
            type: Number,
            required: true,
            default: 2
        },
        description: {
            type: String,
            required: true
        },
        amenities: [{
            type: String
        }],
        images: [{
            type: String
        }],
        is_available: {
            type: Boolean,
            default: true
        },
        availability_dates: {
            start_date: { type: Date },
            end_date: { type: Date }
        }
    },
    { timestamps: true }
);

// Add virtual field for sample image
roomSchema.virtual('sample_image').get(function () {
    return this.images && this.images.length > 0 ? this.images[0] : null;
});

// Define a toJSON method to include virtuals when converting to JSON
roomSchema.set('toJSON', { virtuals: true });
roomSchema.set('toObject', { virtuals: true });

// Check if the model already exists before creating a new one
const Room = mongoose.models.Room || mongoose.model("Room", roomSchema);

export default Room;
