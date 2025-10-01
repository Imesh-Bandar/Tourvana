import express from "express";
import { getAllRooms, createRooms, updateRooms, deleteRooms, checkAvailableRooms } from "../../controller/Hotel_Manager/rooms/hotel_roomsController.js";
import { bookRoom, viewBookings, viewUserBookings, updateBooking, deleteBooking } from "../../controller/Hotel_Manager/rooms/room_bookingController.js";
import { verifyToken, isHotelManager } from "../../middleware/Auth/Verfiytoken.js";
import { searchRooms } from "../../controller/Hotel_Manager/Search/searchRoomController.js";
import { getRoomsReport } from "../../controller/Hotel_Manager/reportGenarate/reportGenarate.js";
import Room from "../../models/Hotel_Manager/hotel_rooms.model.js";

const router = express.Router();

// Public route for getting rooms by manager (for booking page)
router.get('/', async (req, res) => {
    try {
        const { manager_id } = req.query;

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: 'Manager ID is required'
            });
        }

        const rooms = await Room.find({
            hotel_manager_id: manager_id,
            is_available: true
        }).select('room_type description price_per_night capacity amenities images location is_available');

        res.status(200).json({
            success: true,
            data: { rooms }
        });
    } catch (error) {
        console.error('Error fetching rooms:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching rooms',
            error: error.message
        });
    }
});

// CRUD API for managing rooms (protected routes)

// GET /api/rooms/all - Get all rooms (accessible by hotel managers only)
router.get("/all", verifyToken, isHotelManager, getAllRooms);

// POST /api/rooms - Create a new room (accessible by hotel managers only)
router.post("/", verifyToken, isHotelManager, createRooms);

// PUT /api/rooms/:id - Update a room (accessible by hotel managers only)
router.put("/:id", verifyToken, isHotelManager, updateRooms);

// DELETE /api/rooms/:id - Delete a room (accessible by hotel managers only)
router.delete("/:id", verifyToken, isHotelManager, deleteRooms);

// API to book a room
router.post("/book/:id", verifyToken, isHotelManager, bookRoom);

// View all bookings
router.get("/bookings", verifyToken, isHotelManager, viewBookings);

// View bookings for a specific user
router.get("/bookings/user/:userId", verifyToken, isHotelManager, viewUserBookings);

// Check available rooms
router.get("/available", verifyToken, isHotelManager, checkAvailableRooms);

// Update a booking
router.put("/bookings/:id", updateBooking);

// Delete a booking
router.delete("/bookings/:id", deleteBooking);

// Search rooms
router.get("/search", searchRooms);

// Generate reports
router.get("/report", getRoomsReport);

export default router;
