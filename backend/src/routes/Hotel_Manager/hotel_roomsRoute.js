import express from "express";
import { getAllRooms, createRooms, updateRooms, deleteRooms , checkAvailableRooms} from "../../controller/Hotel_Manager/rooms/hotel_roomsController.js";
import { bookRoom , viewBookings , viewUserBookings  ,updateBooking ,deleteBooking} from "../../controller/Hotel_Manager/rooms/room_bookingController.js";
import { verifyToken, isHotelManager } from "../../middleware/Auth/Verfiytoken.js";
import {searchRooms} from "../../controller/Hotel_Manager/Search/searchRoomController.js";
import {getRoomsReport} from "../../controller/Hotel_Manager/reportGenarate/reportGenarate.js";

// Import middleware

const router = express.Router();

// CRUD API for managing rooms

// GET /api/v1/rooms - Get all rooms (accessible by hotel managers only)
router.get("/", verifyToken, isHotelManager, getAllRooms);

// POST /api/v1/rooms - Create a new room (accessible by hotel managers only)
router.post("/", verifyToken, isHotelManager, createRooms);

// PUT /api/v1/rooms/:id - Update a room (accessible by hotel managers only)
router.put("/:id", verifyToken, isHotelManager, updateRooms);

// DELETE /api/v1/rooms/:id - Delete a room (accessible by hotel managers only)
router.delete("/:id", verifyToken, isHotelManager, deleteRooms);

// API to book a room
router.post("/book/:id",verifyToken,isHotelManager, bookRoom);  // Accepts roomId in the route params

// View all bookings
router.get("/bookings",verifyToken,isHotelManager, viewBookings);

// View bookings for a specific user
router.get("/bookings/user/:userId",verifyToken,isHotelManager, viewUserBookings);

// Check available rooms
//router.get("/available",verifyToken,isHotelManager, checkAvailableRooms);
router.get("/available", verifyToken, isHotelManager, checkAvailableRooms);


// Update a booking
router.put("/bookings/:id", updateBooking);

// Delete a booking
router.delete("/bookings/:id", deleteBooking);

// Search rooms
router.get("/search", searchRooms);

router.get("/report", getRoomsReport);

export default router;
