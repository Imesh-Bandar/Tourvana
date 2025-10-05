import User from "../../models/Auth/User.Model.js";
import HotelRoom from "../../models/Hotel_Manager/Hotel_Room.model.js";
import Package from "../../models/Hotel_Manager/Package.model.js";

/**
 * Get all public hotel listings
 */
export const getPublicHotels = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            location,
            name,
            facilities
        } = req.query;

        const pageNum = parseInt(page);
        const pageSize = parseInt(limit);
        const skip = (pageNum - 1) * pageSize;

        // Build query to find hotel managers
        const query = {
            primary_role: 'hotel_manager',
            'roles.hotel_manager.approval_status': 'approved',
            is_active: true
        };

        if (name) {
            query.$or = [
                { name: { $regex: name, $options: 'i' } },
                { 'roles.hotel_manager.hotel_name': { $regex: name, $options: 'i' } }
            ];
        }

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (facilities) {
            query['roles.hotel_manager.facilities'] = {
                $in: facilities.split(',').map(f => new RegExp(f.trim(), 'i'))
            };
        }

        const [hotels, total] = await Promise.all([
            User.find(query)
                .select('name email profile_picture location roles.hotel_manager created_at')
                .sort({ 'roles.hotel_manager.hotel_name': 1 })
                .skip(skip)
                .limit(pageSize),
            User.countDocuments(query)
        ]);

        // Format response
        const formattedHotels = hotels.map(hotel => ({
            id: hotel._id,
            name: hotel.roles.hotel_manager.hotel_name || hotel.name,
            email: hotel.email,
            profile_picture: hotel.profile_picture,
            location: hotel.location,
            description: hotel.roles.hotel_manager.description,
            facilities: hotel.roles.hotel_manager.facilities || [],
            created_at: hotel.created_at
        }));

        res.status(200).json({
            success: true,
            message: "Hotels retrieved successfully",
            data: {
                hotels: formattedHotels,
                pagination: {
                    total,
                    page: pageNum,
                    pageSize,
                    totalPages: Math.ceil(total / pageSize)
                }
            }
        });
    } catch (error) {
        console.error("Error getting public hotels:", error);
        res.status(500).json({
            success: false,
            message: "Error retrieving hotels",
            error: error.message
        });
    }
};

/**
 * Get all public hotel rooms across all hotels
 * Returns a flat array of rooms with populated hotel manager details
 */
export const getAllPublicRooms = async (req, res) => {
    try {
        const {
            room_type,
            min_price,
            max_price,
            capacity,
            location,
            available_only = 'true',
            page = 1,
            limit = 50
        } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 100);
        const skip = (pageNum - 1) * pageSize;

        // Build query across all hotels
        const query = {};

        if (room_type) {
            query.room_type = room_type;
        }

        if (min_price || max_price) {
            query.price_per_night = {};
            if (min_price) query.price_per_night.$gte = Number(min_price);
            if (max_price) query.price_per_night.$lte = Number(max_price);
        }

        if (capacity) {
            query.capacity = { $gte: Number(capacity) };
        }

        if (available_only === 'true') {
            query.is_available = true;
        }

        if (location) {
            // Location is stored on the manager (hotel) user
            // We'll filter post-fetch for simplicity
        }

        const rooms = await HotelRoom.find(query)
            .populate('manager_id', 'name email location roles')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(pageSize)
            .lean();

        // Optional location filter (based on manager location)
        const filteredRooms = location
            ? rooms.filter(r => (r.manager_id?.location || '').toLowerCase().includes(String(location).toLowerCase()))
            : rooms;

        // Shape data to match frontend expectations: provide hotel_manager_id
        const shapedRooms = filteredRooms.map(r => ({
            ...r,
            hotel_manager_id: r.manager_id
        }));

        return res.status(200).json({
            success: true,
            data: shapedRooms,
            pagination: {
                currentPage: pageNum,
                pageSize,
                totalReturned: shapedRooms.length
            }
        });
    } catch (error) {
        console.error("Error getting public rooms:", error);
        res.status(500).json({
            success: false,
            message: "Error retrieving rooms",
            error: error.message
        });
    }
};

/**
 * Get public hotel details by ID
 */
export const getPublicHotelById = async (req, res) => {
    try {
        const { id } = req.params;

        const hotel = await User.findOne({
            _id: id,
            primary_role: 'hotel_manager',
            'roles.hotel_manager.approval_status': 'approved',
            is_active: true
        }).select('name email profile_picture location roles.hotel_manager created_at');

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }

        // Get room count for this hotel
        const roomCount = await HotelRoom.countDocuments({ manager_id: hotel._id });

        // Format response
        const hotelData = {
            id: hotel._id,
            name: hotel.roles.hotel_manager.hotel_name || hotel.name,
            email: hotel.email,
            profile_picture: hotel.profile_picture,
            location: hotel.location,
            description: hotel.roles.hotel_manager.description,
            facilities: hotel.roles.hotel_manager.facilities || [],
            created_at: hotel.created_at,
            room_count: roomCount
        };

        res.status(200).json({
            success: true,
            message: "Hotel retrieved successfully",
            data: hotelData
        });
    } catch (error) {
        console.error("Error getting hotel:", error);
        res.status(500).json({
            success: false,
            message: "Error retrieving hotel details",
            error: error.message
        });
    }
};

/**
 * Get public rooms by hotel ID
 */
export const getPublicRoomsByHotelId = async (req, res) => {
    try {
        const { hotelId } = req.params;
        const {
            room_type,
            min_price,
            max_price,
            capacity,
            available_only = 'true'
        } = req.query;

        // Build query
        const query = { manager_id: hotelId };

        if (room_type) {
            query.room_type = room_type;
        }

        if (min_price || max_price) {
            query.price_per_night = {};
            if (min_price) query.price_per_night.$gte = Number(min_price);
            if (max_price) query.price_per_night.$lte = Number(max_price);
        }

        if (capacity) {
            query.capacity = { $gte: Number(capacity) };
        }

        if (available_only === 'true') {
            query.is_available = true;
        }

        const rooms = await HotelRoom.find(query);

        res.status(200).json({
            success: true,
            message: "Rooms retrieved successfully",
            data: {
                rooms,
                count: rooms.length
            }
        });
    } catch (error) {
        console.error("Error getting rooms:", error);
        res.status(500).json({
            success: false,
            message: "Error retrieving rooms",
            error: error.message
        });
    }
};

/**
 * Get public packages by hotel ID
 */
export const getPublicHotelPackages = async (req, res) => {
    try {
        const { hotelId } = req.params;

        const packages = await Package.find({
            hotel_id: hotelId,
            is_active: true
        });

        res.status(200).json({
            success: true,
            message: "Packages retrieved successfully",
            data: {
                packages,
                count: packages.length
            }
        });
    } catch (error) {
        console.error("Error getting packages:", error);
        res.status(500).json({
            success: false,
            message: "Error retrieving packages",
            error: error.message
        });
    }
};
