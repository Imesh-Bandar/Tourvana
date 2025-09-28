import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "../../models/Auth/User.Model.js";  // Assuming you have a User model

// Hotel Room Schema
const roomSchema = new mongoose.Schema(
  {
    manager_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // The manager is a User (Hotel Manager)
      required: true,
    },
    location_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Location", // Assuming you have a Location model (optional)
      required: true,
    },
    room_type: {
      type: String,
      enum: ["single", "double", "suite", "deluxe"], // Defines the type of room
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price_per_night: {
      type: Number,
      required: true,
      min: [0, 'Price per night must be a positive number'], // Ensures price cannot be negative
    },
    capacity: {
      type: Number,
      required: true,
      min: [1, 'Capacity must be at least 1'], // Ensures at least one person per room
    },
    amenities: {
      type: [String], // Array of strings for amenities
      default: [],
    },
    is_available: {
      type: Boolean,
      default: true, // Room is available by default
    },
    images: {
      type: [String], // Store image URLs or file paths
      default: [],
    },
    availability: [
      {
        date: {
          type: Date,
          required: true,
        },
        isBooked: {
          type: Boolean,
          default: false, // Default is false, meaning the room is available
        },
      },
    ],
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt fields
);

// Pre-save hook to check any specific logic before saving (e.g., any validation)
roomSchema.pre('save', async function (next) {
  next();
});

// Method to check room availability for a specific date
roomSchema.methods.checkAvailability = function (date) {
  const roomAvailability = this.availability.find(
    (item) => item.date.toISOString().split('T')[0] === date.toISOString().split('T')[0]
  );
  return roomAvailability ? !roomAvailability.isBooked : false; // Return true if the room is not booked for the provided date
};

// Method to book a room
roomSchema.methods.bookRoom = async function (date) {
  const roomAvailability = this.availability.find(
    (item) => item.date.toISOString().split('T')[0] === date.toISOString().split('T')[0]
  );

  if (roomAvailability && !roomAvailability.isBooked) {
    roomAvailability.isBooked = true;
    await this.save();
    return true; // Room booked successfully
  }
  return false; // Room is already booked for this date
};

// Verify JWT token middleware
roomSchema.methods.verifyToken = async function (token) {
  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Log the decoded token contents for debugging
    console.log('Decoded token:', decoded);

    // Find user from token
    const user = await User.findById(decoded.id).select('+password_hash');

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.is_active) {
      throw new Error("Account is deactivated");
    }

    // Attach user to the request object (for use in routes)
    return user;
  } catch (error) {
    throw new Error("Invalid token");
  }
};

// Export the Room model
const Room = mongoose.model('Room', roomSchema);

export default Room;
