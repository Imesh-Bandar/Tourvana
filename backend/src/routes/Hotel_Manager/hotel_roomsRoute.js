import express from "express";
import { getAllRooms, getMyRooms, createRooms, updateRooms, deleteRooms, checkAvailableRooms } from "../../controller/Hotel_Manager/rooms/hotel_roomsController.js";
import { bookRoom, viewBookings, viewUserBookings, updateBooking, deleteBooking } from "../../controller/Hotel_Manager/rooms/room_bookingController.js";
import { verifyToken, isHotelManager } from "../../middleware/auth.js";
import { searchRooms } from "../../controller/Hotel_Manager/Search/searchRoomController.js";
import { getRoomsReport } from "../../controller/Hotel_Manager/reportGenarate/reportGenarate.js";
import Room from "../../models/Hotel_Manager/hotel_rooms.model.js";

const router = express.Router();

// Public route for getting rooms by manager (for booking page)
router.get('/public', async (req, res) => {
    try {
        const { manager_id } = req.query;

        if (!manager_id) {
            return res.status(400).json({
                success: false,
                message: 'Manager ID is required'
            });
        }

        const rooms = await Room.find({
            manager_id: manager_id,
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

// Apply authentication and authorization middleware
router.use(verifyToken);
router.use(isHotelManager);

// CRUD API for managing rooms (protected routes)

// GET /api/v1/hotel-manager/rooms - Get logged-in manager's rooms
router.get("/", getMyRooms);

// GET /api/rooms/all - Get all rooms (accessible by hotel managers only)
router.get("/all", getAllRooms);

// POST /api/rooms - Create a new room (accessible by hotel managers only)
router.post("/", createRooms);

// PUT /api/rooms/:id - Update a room (accessible by hotel managers only)
router.put("/:id", updateRooms);

// DELETE /api/rooms/:id - Delete a room (accessible by hotel managers only)
router.delete("/:id", deleteRooms);

// API to book a room
router.post("/book/:id", bookRoom);

// View all bookings
router.get("/bookings", viewBookings);

// View bookings for a specific user
router.get("/bookings/user/:userId", viewUserBookings);

// Check available rooms
router.get("/available", checkAvailableRooms);

// Update a booking
router.put("/bookings/:id", updateBooking);

// Delete a booking
router.delete("/bookings/:id", deleteBooking);

// Search rooms
router.get("/search", searchRooms);

// Generate reports
router.get("/report", getRoomsReport);

// Routes for hotel rooms
//router.get("/my", getMyRooms); // Add explicit "my" endpoint for getting manager's rooms

export default router;
