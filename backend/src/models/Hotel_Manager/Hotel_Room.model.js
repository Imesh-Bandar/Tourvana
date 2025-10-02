import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
    manager_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, 'Hotel manager ID is required']
    },
    room_number: {
        type: String,
        required: [true, 'Room number is required'],
        trim: true
    },
    room_type: {
        type: String,
        required: [true, 'Room type is required'],
        enum: {
            values: ['single', 'double', 'twin', 'suite', 'deluxe', 'family', 'standard', 'executive', 'presidential', 'villa', 'cottage', 'apartment', 'bungalow', 'penthouse', 'cabana', 'studio'],
            message: '{VALUE} is not a valid room type'
        }
    },
    price_per_night: {
        type: Number,
        required: [true, 'Price per night is required'],
        min: [0, 'Price cannot be negative']
    },
    capacity: {
        type: Number,
        required: [true, 'Capacity is required'],
        min: [1, 'Capacity must be at least 1']
    },
    amenities: {
        type: [String],
        default: []
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    images: {
        type: [String],
        default: []
    },
    is_available: {
        type: Boolean,
        default: true
    },
    location: {
        type: String,
        required: [true, 'Location is required']
    }
}, { timestamps: true });

const HotelRoom = mongoose.model("hotel_room", roomSchema);

export default HotelRoom;
