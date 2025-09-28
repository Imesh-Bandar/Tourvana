import Room from "../../../models/Hotel_Manager/hotel_rooms.model.js";

export const searchRooms = async (req, res) => {
  try {
    const { room_type, min_price, max_price, location, amenities } = req.query;

    // Build query object
    const query = { is_available: true }; // Only available rooms

    if (room_type) {
      query.room_type = room_type; // exact match
    }

    if (location) {
      query.location = { $regex: location, $options: "i" }; // case-insensitive partial match
    }

    if (min_price || max_price) {
      query.price_per_night = {};
      if (min_price) query.price_per_night.$gte = parseFloat(min_price);
      if (max_price) query.price_per_night.$lte = parseFloat(max_price);
    }

    if (amenities) {
      // Accept comma-separated list of amenities
      const amenitiesArray = amenities.split(",").map(a => a.trim());
      query.amenities = { $all: amenitiesArray }; // must have all listed amenities
    }

    const rooms = await Room.find(query);

    if (rooms.length === 0) {
      return res.status(404).json({ message: "No rooms found matching the criteria" });
    }

    res.status(200).json({ rooms });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
