import express from "express";
// import {
//   createBooking,
//   getGuideBookings,
//   updateBookingStatus
// } from "../controllers/BookingController.js";
import { createBooking, getGuideBookings, updateBookingStatus, getAllBookings } from "../../../controller/Tour_guid/BookingController.js";


const router = express.Router();


router.post("/", createBooking);

router.get("/", getAllBookings);

router.get("/guide/:id", getGuideBookings);


router.patch("/:id/status", updateBookingStatus);

export default router;
