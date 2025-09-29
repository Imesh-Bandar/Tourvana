import Booking from "../../models/Tour_guid/Booking.js"
import TourGuide from "../../models/Tour_guid/TourGuide.js";

export const createBooking = async (req, res) => {
  try {
    const { tourGuideId, tourDate } = req.body;

    const guide = await TourGuide.findById(tourGuideId);
    if (!guide || !guide.active) {
      return res.status(404).json({ message: "Tour guide not available" });
    }

    const booking = new Booking({
      tourGuide: tourGuideId,
      tourist: req.user._id, 
      tourDate,
      status: "pending",
      paymentStatus: "unpaid"
    });

    await booking.save();
    res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


export const getGuideBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ tourGuide: req.params.id })
      .populate("tourist", "name email")
      .populate("tourGuide", "name email");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json({ message: "Booking status updated", booking });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("tourist", "name email")
      .populate("tourGuide", "name email");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};




 
