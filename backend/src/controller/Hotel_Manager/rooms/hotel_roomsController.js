import Room from "../../../models/Hotel_Manager/hotel_rooms.model.js";

export async function getAllRooms (req, res) {
  try {
    const rooms = await Room.find();
    res.status(200).json(rooms);
  } catch (error) {
    console.log("Error in getAllRooms");
    
    res.status(500).json({ message: "Internal server error" })
  }
}


export async function createRooms (req, res) {
  try {
    const {
      manager_id,
      location_id,
      room_type,
      description,
      price_per_night,
      capacity,
      amenities,
      is_available,
      images,
      availability,
    } = req.body;

    // Create a new room instance
    const room = new Room({
      manager_id,
      location_id,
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

    res.status(201).json({
      message: "Room created successfully",
      data: savedRoom,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}


export async function updateRooms (req, res) {
  try {
    const updatedRoom = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // return updated doc
      runValidators: true, // validate against schema
    });
    if (!updatedRoom) return res.status(404).json({ message: "Room not found" });
    res.json(updatedRoom);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export async function deleteRooms (req, res) {
  try {
    const deletedRoom = await Room.findByIdAndDelete(req.params.id);
    if (!deletedRoom) return res.status(404).json({ message: "Room not found" });
    res.json({ message: "Room deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};