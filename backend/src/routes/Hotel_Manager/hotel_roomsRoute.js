import express from "express";
import {
  getAllRooms,
  createRooms,
  updateRooms,
  deleteRooms,
  checkAvailableRooms
} from "../../controller/Hotel_Manager/rooms/hotel_roomsController.js";

import {
  // EXISTING
  bookRoom,
  viewBookings,        // (keep if you use it elsewhere)
  viewUserBookings,
  updateBooking,
  deleteBooking,
  // NEW for manager flow 👇
  listManagerBookings, // NEW
  getBookingById,      // NEW
  updateBookingStatus, // NEW
  checkInBooking,      // NEW
  checkOutBooking      // NEW
} from "../../controller/Hotel_Manager/rooms/room_bookingController.js";

import { verifyToken, isHotelManager /*, isTourGuide*/ } from "../../middleware/Auth/Verfiytoken.js";
import { searchRooms } from "../../controller/Hotel_Manager/Search/searchRoomController.js";
import { getRoomsReport } from "../../controller/Hotel_Manager/reportGenarate/reportGenarate.js";
import Room from "../../models/Hotel_Manager/hotel_rooms.model.js";

const router = express.Router();

/**
 * PUBLIC: rooms by manager for booking page
 * GET /api/rooms?manager_id=<id>
 */
router.get('/', async (req, res) => {
  try {
    const { manager_id } = req.query;

    if (!manager_id) {
      return res.status(400).json({ success: false, message: 'Manager ID is required' });
    }

    const rooms = await Room.find({
      hotel_manager_id: manager_id,
      is_available: true
    }).select('room_type description price_per_night capacity amenities images location is_available');

    res.status(200).json({ success: true, data: { rooms } });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ success: false, message: 'Error fetching rooms', error: error.message });
  }
});

/* ---------------------- ROOMS CRUD (Hotel Manager) ---------------------- */

// GET /api/rooms/all
router.get("/all", verifyToken, isHotelManager, getAllRooms);

// POST /api/rooms
router.post("/", verifyToken, isHotelManager, createRooms);

// PUT /api/rooms/:id
router.put("/:id", verifyToken, isHotelManager, updateRooms);

// DELETE /api/rooms/:id
router.delete("/:id", verifyToken, isHotelManager, deleteRooms);

// /* ---------------------- ROOM BOOKINGS ---------------------- */

// /**
//  * CREATE booking
//  * CHANGED: removed `isHotelManager` so **tour guides / users** can book rooms
//  * POST /api/rooms/book/:id  (id = room_id)
//  */
// router.post("/book/:id", verifyToken /*, isTourGuide*/, bookRoom); // CHANGED

// /**
//  * MANAGER: list bookings for the logged-in manager
//  * NEW endpoint used by your dashboard's "Bookings" tab
//  * GET /api/rooms/bookings/manager?status=pending|confirmed|checked_in|...
//  */
// router.get("/bookings/manager", verifyToken, isHotelManager, listManagerBookings); // NEW

// /**
//  * MANAGER: booking details
//  * GET /api/rooms/bookings/:id
//  */
// router.get("/bookings/:id", verifyToken, isHotelManager, getBookingById); // NEW

// /**
//  * MANAGER: approve/reject/cancel
//  * PATCH /api/rooms/bookings/:id/status   { status: 'confirmed'|'rejected'|'cancelled', manager_response? }
//  */
// router.patch("/bookings/:id/status", verifyToken, isHotelManager, updateBookingStatus); // NEW

// /**
//  * MANAGER: check-in
//  * POST /api/rooms/bookings/:id/check-in
//  */
// router.post("/bookings/:id/check-in", verifyToken, isHotelManager, checkInBooking); // NEW

// /**
//  * MANAGER: check-out (optional extra charges)
//  * POST /api/rooms/bookings/:id/check-out   { extra_charges?: number, note?: string }
//  */
// router.post("/bookings/:id/check-out", verifyToken, isHotelManager, checkOutBooking); // NEW

// /**
//  * OPTIONAL: keep your existing endpoints if you still need them elsewhere
//  * GET /api/rooms/bookings
//  */
// router.get("/bookings", verifyToken, isHotelManager, viewBookings);

// // GET /api/rooms/bookings/user/:userId
// router.get("/bookings/user/:userId", verifyToken, viewUserBookings);

// // Check available rooms
// router.get("/available", verifyToken, isHotelManager, checkAvailableRooms);

// // Update a booking (generic) — keep if you still use it
// router.put("/bookings/:id", verifyToken, updateBooking);

// // Delete a booking
// router.delete("/bookings/:id", verifyToken, deleteBooking);

// Search rooms
router.get("/search", searchRooms);

// Generate reports
router.get("/report", getRoomsReport);

export default router;
