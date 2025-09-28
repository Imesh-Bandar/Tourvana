import Room from "../../../models/Hotel_Manager/hotel_rooms.model.js";
import RoomBooking from "../../../models/Hotel_Manager/room_booking.js";

export const bookRoom = async (req, res) => {
  try {
    const { roomId, userId, start_date, end_date } = req.body;

    if (!roomId || !userId || !start_date || !end_date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: "Room not found" });

    // Check availability for the date range (optional, for multi-date booking)
    const isAvailable = room.availability.every(
      (item) =>
        item.date >= new Date(start_date) &&
        item.date <= new Date(end_date) &&
        !item.isBooked
    );

    if (!isAvailable) return res.status(400).json({ message: "Room not available for selected dates" });

    // Mark the dates as booked in the Room schema
    room.availability.forEach((item) => {
      if (item.date >= new Date(start_date) && item.date <= new Date(end_date)) {
        item.isBooked = true;
      }
    });

    await room.save();

    // Create a new booking in RoomBooking table
    const totalDays = Math.ceil(
      (new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24)
    );

    const newBooking = new RoomBooking({
      room_id: room._id,
      manager_id: room.manager_id,
      room_type: room.room_type,
      description: room.description,
      price_per_night: room.price_per_night,
      capacity: room.capacity,
      amenities: room.amenities,
      user_id: userId, //USER
      start_date,
      end_date,
      total_amount: room.price_per_night * totalDays,
      status: "confirmed",
      payment_status: "pending",
    });

    await newBooking.save();

    return res.status(200).json({ message: "Room booked successfully", booking: newBooking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

//////////////////////////////////////////////////////////////////////////////////
// View all bookings
export const viewBookings = async (req, res) => {
  try {
    const bookings = await RoomBooking.find()
      .populate("room_id")  // Populate room details
      .populate("user_id")  // Populate user details
      .exec();

    if (bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found" });
    }

    return res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// View bookings for a specific user
export const viewUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await RoomBooking.find({ user_id: userId })
      .populate("room_id")
      .populate("user_id")
      .exec();

    if (bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found for this user" });
    }

    return res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

