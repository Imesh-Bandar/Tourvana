import Room from "../../models/Hotel_Manager/Hotel_Room.model.js";
import mongoose from "mongoose";
import { notifyTouristsAboutNewService } from "../../services/notificationService.js";

// Create a new room
export const createRoom = async (req, res) => {
    try {
        // Get the manager_id from the authenticated user
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: "Manager ID is required"
            });
        }

        // Validate room_type against allowed values
        const validRoomTypes = [
            'single', 'double', 'twin', 'suite', 'deluxe',
            'family', 'standard', 'executive', 'presidential', 'villa',
            'cottage', 'apartment', 'bungalow', 'penthouse', 'cabana', 'studio'
        ];

        if (!validRoomTypes.includes(req.body.room_type?.toLowerCase())) {
            return res.status(400).json({
                success: false,
                message: `Invalid room type. Must be one of: ${validRoomTypes.join(', ')}`
            });
        }

        // Ensure location is provided
        if (!req.body.location) {
            return res.status(400).json({
                success: false,
                message: "Location is required"
            });
        }

        // Create room with manager_id from authenticated user
        const roomData = {
            ...req.body,
            manager_id,
            room_type: req.body.room_type.toLowerCase() // Ensure lowercase for consistency
        };

        const room = new Room(roomData);
        await room.save();

        // Notify all tourists about the new hotel room
        try {
            await notifyTouristsAboutNewService(
                manager_id,
                'hotel',
                `${room.room_type} Room - ${room.location}`,
                room._id,
                {
                    room_type: room.room_type,
                    price_per_night: room.price_per_night,
                    capacity: room.capacity,
                    location: room.location,
                    amenities: room.amenities
                }
            );
        } catch (notificationError) {
            console.error('Failed to send notifications for new hotel room:', notificationError);
            // Don't fail the creation if notification fails
        }

        res.status(201).json({
            success: true,
            message: "Room created successfully",
            data: room
        });
    } catch (error) {
        console.error("Error creating room:", error);
        res.status(500).json({
            success: false,
            message: "Failed to create room",
            error: error.message
        });
    }
};

// Get all rooms for the authenticated manager
export const getMyRooms = async (req, res) => {
    try {
        const manager_id = req.user.id || req.user._id || req.user.userId;

        const rooms = await Room.find({ manager_id });

        res.status(200).json({
            success: true,
            count: rooms.length,
            data: { rooms }
        });
    } catch (error) {
        console.error("Error fetching rooms:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch rooms",
            error: error.message
        });
    }
};

// Get a single room by ID
export const getRoomById = async (req, res) => {
    try {
        const { id } = req.params;
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID format"
            });
        }

        const room = await Room.findOne({ _id: id, manager_id });

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found or unauthorized"
            });
        }

        res.status(200).json({
            success: true,
            data: room
        });
    } catch (error) {
        console.error("Error fetching room:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch room",
            error: error.message
        });
    }
};

// Update a room
export const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID format"
            });
        }

        // Validate room_type if provided
        if (req.body.room_type) {
            const validRoomTypes = [
                'single', 'double', 'twin', 'suite', 'deluxe',
                'family', 'standard', 'executive', 'presidential', 'villa',
                'cottage', 'apartment', 'bungalow', 'penthouse', 'cabana', 'studio'
            ];

            if (!validRoomTypes.includes(req.body.room_type.toLowerCase())) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid room type. Must be one of: ${validRoomTypes.join(', ')}`
                });
            }
            req.body.room_type = req.body.room_type.toLowerCase();
        }

        // Find and update the room
        const room = await Room.findOneAndUpdate(
            { _id: id, manager_id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found or unauthorized"
            });
        }

        res.status(200).json({
            success: true,
            message: "Room updated successfully",
            data: room
        });
    } catch (error) {
        console.error("Error updating room:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update room",
            error: error.message
        });
    }
};

// Delete a room
export const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID format"
            });
        }

        const room = await Room.findOneAndDelete({ _id: id, manager_id });

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found or unauthorized"
            });
        }

        res.status(200).json({
            success: true,
            message: "Room deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting room:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete room",
            error: error.message
        });
    }
};

// Toggle room availability
export const toggleAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const manager_id = req.user.id || req.user._id || req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID format"
            });
        }

        const room = await Room.findOne({ _id: id, manager_id });

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found or unauthorized"
            });
        }

        // Toggle the availability
        room.is_available = !room.is_available;
        await room.save();

        res.status(200).json({
            success: true,
            message: `Room is now ${room.is_available ? 'available' : 'unavailable'}`,
            data: room
        });
    } catch (error) {
        console.error("Error toggling room availability:", error);
        res.status(500).json({
            success: false,
            message: "Failed to toggle room availability",
            error: error.message
        });
    }
};
