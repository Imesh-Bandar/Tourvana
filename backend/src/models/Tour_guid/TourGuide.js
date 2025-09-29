import mongoose from "mongoose";

const tourGuideSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true 
    },
    active: { 
        type: Boolean, 
        default: true 
    },
    specialization: { 
        type: String,
        required: true
    },
    experience: { 
        type: Number,
        required: true 
    },
    languages: [{
        type: String,
        required: true
    }],
    certifications: [{
        type: String,
        required: true
    }],
    availability: {
        weekdays: {
            type: Boolean,
            default: true
        },
        weekends: {
            type: Boolean,
            default: true
        }
    },
    hourlyRate: {
        type: Number,
        required: true
    },
    contact_number: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const TourGuide = mongoose.model("TourGuide", tourGuideSchema);
export default TourGuide;
