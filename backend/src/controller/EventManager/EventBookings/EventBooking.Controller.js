import EventBooking from "../../../models/EventBookings/EventBooking.js";


// Create Booking
export const createBooking = async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();
    res.status(201).json({ message: "Booking created successfully", booking });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get Bookings for an Event
export const getBookingsByEvent = async (req, res) => {
  try {
    const bookings = await Booking.find({ event_id: req.params.eventId }).populate("user_id");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Booking Status
export const updateBookingStatus = async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Booking not found" });
    res.json({ message: "Booking status updated", updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
