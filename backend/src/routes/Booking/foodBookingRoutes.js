import express from "express";
import {
  createFoodBooking,
  getUserFoodBookings,
  getProviderFoodBookings,
  updateBookingStatus,
  cancelBooking,
  addRatingReview,
  getBookingDetails
} from "../../controller/Booking/foodBookingController.js";
import { verifyToken, isFoodProviderApproved } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Create food booking
router.post("/create", verifyToken, createFoodBooking);

// Get user's food bookings
router.get("/user", verifyToken, getUserFoodBookings);

// Get provider's food bookings
router.get("/provider", verifyToken, isFoodProviderApproved, getProviderFoodBookings);

// Update booking status (provider only)
router.put("/:booking_id/status", verifyToken, isFoodProviderApproved, updateBookingStatus);

// Cancel booking
router.put("/:booking_id/cancel", verifyToken, cancelBooking);

// Add rating and review
router.post("/:booking_id/review", verifyToken, addRatingReview);

// Get booking details
router.get("/:booking_id", verifyToken, getBookingDetails);

export default router;