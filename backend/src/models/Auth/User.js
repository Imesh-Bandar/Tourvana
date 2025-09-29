import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true, "Password is required"]
    },
    role: {
        type: String,
        enum: ["tourist", "tour_guide", "food_provider", "event_manager", "hotel_manager"],
        required: true
    },
    contact_number: {
        type: String,
        required: [true, "Contact number is required"]
    },
    // Role-specific data
    tour_guide: {
        specialization: String,
        experience: Number,
        languages: [String],
        certifications: [String],
        availability: {
            weekdays: Boolean,
            weekends: Boolean
        },
        hourlyRate: Number
    },
    tourist: {
        preferences: [String],
        nationality: String,
        passportNumber: String,
        emergencyContact: {
            name: String,
            relationship: String,
            phone: String
        }
    }
}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);
export default User;
