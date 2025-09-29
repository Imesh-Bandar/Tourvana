import RoomBooking from "../../../models/Hotel_Manager/room_booking.js";
import Room from "../../../models/Hotel_Manager/hotel_rooms.model.js";

export const getRoomsReport = async (req, res) => {
  try {
    // Aggregate bookings by room
    const report = await RoomBooking.aggregate([
      {
        $group: {
          _id: "$room_id",                   // Group by room
          totalBookings: { $sum: 1 },        // Count bookings
          totalAmount: { $sum: "$total_amount" } // Sum total_amount
        }
      },
      {
        $lookup: {
          from: "rooms",                      // Join with rooms collection
          localField: "_id",
          foreignField: "_id",
          as: "room_details"
        }
      },
      {
        $unwind: "$room_details"              // Flatten room details
      },
      {
        $project: {
          _id: 0,
          room_id: "$_id",
          room_name: "$room_details.room_type",
          description: "$room_details.description",
          price_per_night: "$room_details.price_per_night",
          totalBookings: 1,
          totalAmount: 1
        }
      }
    ]);

    res.status(200).json({ report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
