// routes/Hotel_Manager/bookingRoutes.js
// NOTE: This router is mounted at /api/v1/bookings in server.js

import express from "express";
import {
  createHotelBooking,          // POST   /
  getTouristHotelBookings,     // GET    /tourist
  getManagerHotelBookings,     // GET    /manager
  getHotelBookingDetails,      // GET    /:bookingId
  updateHotelBookingStatus,    // PUT    /:bookingId/status
  checkIn,                     // POST   /:bookingId/checkin
  checkOut,                    // POST   /:bookingId/checkout
  cancelHotelBooking,          // PUT    /:bookingId/cancel
  addHotelBookingReview        // POST   /:bookingId/review
} from "../../controller/Hotel_Manager/hotelBookingController.js";

// CHANGED: ensure the import path matches your project structure exactly (case sensitive on Linux)
import { verifyToken, isTourist, isHotelManager } from "../../middleware/auth.js";

const router = express.Router();

// NEW (dev): simple logger so you can confirm requests are hitting this router
router.use((req, _res, next) => {
  console.log(`➡️  [/api/v1/bookings] ${req.method} ${req.originalUrl}`);
  next();
});

/**
 * Create a hotel/room booking (Tourist only)
 * POST /api/v1/bookings
 */
router.post("/", verifyToken, isTourist, createHotelBooking);

/**
 * Get current tourist's bookings
 * GET /api/v1/bookings/tourist
 * Optional: ?status=pending|confirmed|checked_in|checked_out|cancelled|rejected|all
 */
router.get("/tourist", verifyToken, isTourist, getTouristHotelBookings);

/**
 * Get current manager's bookings (Hotel Manager only)
 * GET /api/v1/bookings/manager
 * Optional: ?status=pending|confirmed|checked_in|checked_out|cancelled|rejected|all
 */
router.get("/manager", verifyToken, isHotelManager, getManagerHotelBookings);

/**
 * Get a booking by id (Tourist or Manager involved in the booking)
 * GET /api/v1/bookings/:bookingId
 */
router.get("/:bookingId", verifyToken, getHotelBookingDetails);

/**
 * Update booking status (Hotel Manager only)
 * PUT /api/v1/bookings/:bookingId/status
 * Body: { status: "confirmed" | "rejected" | "cancelled", manager_response?: string }
 */
router.put("/:bookingId/status", verifyToken, isHotelManager, updateHotelBookingStatus);

/**
 * Check-in a guest (Hotel Manager only)
 * POST /api/v1/bookings/:bookingId/checkin
 */
router.post("/:bookingId/checkin", verifyToken, isHotelManager, checkIn);

/**
 * Check-out a guest (Hotel Manager only)
 * POST /api/v1/bookings/:bookingId/checkout
 * Body: { extra_charges?: number }
 */
router.post("/:bookingId/checkout", verifyToken, isHotelManager, checkOut);

/**
 * Cancel a booking (Tourist OR Manager involved)
 * PUT /api/v1/bookings/:bookingId/cancel
 * Body: { cancellation_reason?: string }
 */
router.put("/:bookingId/cancel", verifyToken, cancelHotelBooking);

/**
 * Add a review to a booking (Tourist only; typically after checkout)
 * POST /api/v1/bookings/:bookingId/review
 * Body: { rating: number, review: string }
 */
router.post("/:bookingId/review", verifyToken, isTourist, addHotelBookingReview);

export default router;
