import TourGuide from "../models/TourGuide.js";

//Create Tour Guide Profile
export const createTourGuide = async (req, res) => {
  try {
    const guide = new TourGuide(req.body);
    await guide.save();
    res.status(201).json(guide);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

//View Bookings for a Tour Guide
export const viewBookings = async (req, res) => {
  try {
    const guide = await TourGuide.findById(req.params.id);
    if (!guide) return res.status(404).json({ message: "Guide not found" });
    res.json(guide.bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//Update Availability
export const updateAvailability = async (req, res) => {
  try {
    const { availability } = req.body;
    const guide = await TourGuide.findByIdAndUpdate(
      req.params.id,
      { availability },
      { new: true }
    );
    if (!guide) return res.status(404).json({ message: "Guide not found" });
    res.json({ message: "Availability updated", guide });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

//Deactivate Profile (instead of delete)
export const deactivateProfile = async (req, res) => {
  try {
    const guide = await TourGuide.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true }
    );
    if (!guide) return res.status(404).json({ message: "Guide not found" });
    res.json({ message: "Profile deactivated", guide });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
