import Room from "../../../models/Hotel_Manager/hotel_rooms.model.js";
import { notifyTouristsAboutNewService } from "../../../services/notificationService.js";

export async function getAllRooms(req, res) {
  try {
    const rooms = await Room.find();
    res.status(200).json(rooms);
  } catch (error) {
    console.log("Error in getAllRooms");

    res.status(500).json({ message: "Internal server error" })
  }
}

// Get rooms for the logged-in manager
export async function getMyRooms(req, res) {
  try {
    const managerId = req.user.id; // Get from authenticated user

    const rooms = await Room.find({ manager_id: managerId });

    res.status(200).json({
      success: true,
      data: { rooms }
    });
  } catch (error) {
    console.error("Error in getMyRooms:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
}


export async function createRooms(req, res) {
  try {
    const {
      manager_id,
      location,
      room_type,
      description,
      price_per_night,
      capacity,
      amenities,
      is_available,
      images,
      availability,
    } = req.body;

    // Use manager_id from request body or from authenticated user
    const actualManagerId = manager_id || req.user?.id;

    if (!actualManagerId) {
      return res.status(400).json({
        success: false,
        message: "Manager ID is required"
      });
    }

    // Create a new room instance
    const room = new Room({
      manager_id: actualManagerId,
      location,
      room_type,
      description,
      price_per_night,
      capacity,
      amenities,
      is_available,
      images,
      availability,
    });

    // Save to DB
    const savedRoom = await room.save();

    // Notify all tourists about the new hotel room
    try {
      await notifyTouristsAboutNewService(
        actualManagerId,
        'hotel',
        `${savedRoom.room_type} Room - ${savedRoom.location}`,
        savedRoom._id,
        {
          room_type: savedRoom.room_type,
          price_per_night: savedRoom.price_per_night,
          capacity: savedRoom.capacity,
          location: savedRoom.location,
          amenities: savedRoom.amenities
        }
      );
    } catch (notificationError) {
      console.error('Failed to send notifications for new hotel room:', notificationError);
      // Don't fail the creation if notification fails
    }

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: savedRoom,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
}


export async function updateRooms(req, res) {
  try {
    const updatedRoom = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // return updated doc
      runValidators: true, // validate against schema
    });
    if (!updatedRoom) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }
    res.json({
      success: true,
      message: "Room updated successfully",
      data: updatedRoom
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};


export async function deleteRooms(req, res) {
  try {
    const deletedRoom = await Room.findByIdAndDelete(req.params.id);
    if (!deletedRoom) {
      return res.status(404).json({
        success: false,
        message: "Room not found"
      });
    }
    res.json({
      success: true,
      message: "Room deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const checkAvailableRooms = async (req, res) => {
  try {
    // Find all rooms where is_available is true
    const rooms = await Room.find({ is_available: true });

    if (rooms.length === 0) {
      return res.status(404).json({ message: "No available rooms found" });
    }

    res.status(200).json({ availableRooms: rooms });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Function to book a room
// // Method to book a room
// export async function bookRoom(req, res) {
//   try {
//     const { id } = req.params; // Get room ID from URL params
//     const { date } = req.body; // Get booking date from request body

//     // Find the room by ID
//     const room = await Room.findById(id);

//     if (!room) {
//       return res.status(404).json({
//         success: false,
//         message: "Room not found",
//       });
//     }

//     // Call the bookRoom method to book the room for the given date
//     const bookingSuccess = await room.bookRoom(new Date(date));

//     if (bookingSuccess) {
//       return res.status(200).json({
//         success: true,
//         message: "Room booked successfully",
//       });
//     } else {
//       return res.status(400).json({
//         success: false,
//         message: "Room is already booked for this date",
//       });
//     }
//   } catch (error) {
//     console.error("Error in booking room:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Internal server error",
//     });
//   }
// }