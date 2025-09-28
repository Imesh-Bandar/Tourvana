import express from "express";
import {
  createBooking,
  getBookingsByEvent,
  updateBookingStatus,
} from "../../controller/EventManager/EventBookings/EventBooking.Controller.js";

const router = express.Router();

router.post("/", createBooking);
router.get("/event/:eventId", getBookingsByEvent);
router.put("/:id", updateBookingStatus);

export default router;
