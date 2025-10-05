import express from 'express';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import User from '../../models/Auth/User.Model.js';
import {
    getPublicHotels,
    getPublicHotelById,
    getPublicRoomsByHotelId,
    getPublicHotelPackages,
    getAllPublicRooms
} from '../../controller/Public/hotelController.js';

const router = express.Router();

// Public routes for hotels that don't require authentication
// NOTE: Define explicit '/hotels' routes BEFORE dynamic '/:id' to avoid conflicts

// REMOVED DUPLICATE ROUTE - using getPublicHotels above
// Get all hotels with their basic info
/*
router.get('/hotels', async (req, res) => {
    try {
        const { page = 1, limit = 12, location, rating_min, price_max } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Find hotel managers
        const filter = {
            primary_role: 'hotel_manager',
            'roles.hotel_manager.approval_status': 'approved',
            is_active: true
        };

        if (location) {
            filter.location = new RegExp(location, 'i');
        }

        const [hotels, totalCount] = await Promise.all([
            User.find(filter)
                .select('name email contact_number profile_picture roles location')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            User.countDocuments(filter)
        ]);

        // Get room information for each hotel
        const hotelsWithRooms = await Promise.all(
            hotels.map(async (hotel) => {
                const rooms = await Room.find({
                    manager_id: hotel._id,
                    is_available: true
                }).select('room_type price_per_night capacity amenities');

                return {
                    ...hotel.toObject(),
                    rooms: rooms.slice(0, 3), // Show only first 3 rooms
                    total_rooms: rooms.length,
                    min_price: rooms.length > 0 ? Math.min(...rooms.map(r => r.price_per_night)) : 0,
                    max_price: rooms.length > 0 ? Math.max(...rooms.map(r => r.price_per_night)) : 0
                };
            })
        );

        res.json({
            success: true,
            data: {
                hotels: hotelsWithRooms,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });
    } catch (error) {
        console.error('Error fetching hotels:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching hotels',
            error: error.message
        });
    }
});
*/

// REMOVED DUPLICATE ROUTE - using getPublicHotelById and getPublicRoomsByHotelId above
// Get hotel details by ID
/*
router.get('/hotels/:hotelId', async (req, res) => {
    try {
        const { hotelId } = req.params;

        const hotel = await User.findOne({
            _id: hotelId,
            primary_role: 'hotel_manager',
            is_active: true
        }).select('name email contact_number profile_picture roles location');

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: 'Hotel not found'
            });
        }

        // Get all rooms for this hotel
        const rooms = await Room.find({
            manager_id: hotelId,
            is_available: true
        });

        res.json({
            success: true,
            data: {
                hotel: {
                    ...hotel.toObject(),
                    rooms,
                    total_rooms: rooms.length,
                    min_price: rooms.length > 0 ? Math.min(...rooms.map(r => r.price_per_night)) : 0,
                    max_price: rooms.length > 0 ? Math.max(...rooms.map(r => r.price_per_night)) : 0
                }
            }
        });
    } catch (error) {
        console.error('Error fetching hotel details:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching hotel details',
            error: error.message
        });
    }
});
*/

// REMOVED DUPLICATE ROUTE - using getPublicRoomsByHotelId above
// Get rooms for a specific hotel
/*
router.get('/hotels/:hotelId/rooms', async (req, res) => {
    try {
        const { hotelId } = req.params;
        const { room_type, price_min, price_max, capacity_min } = req.query;

        const filter = {
            hotel_manager_id: hotelId,
            is_available: true
        };

        if (room_type) {
            filter.room_type = new RegExp(room_type, 'i');
        }

        if (price_min || price_max) {
            filter.price_per_night = {};
            if (price_min) filter.price_per_night.$gte = parseFloat(price_min);
            if (price_max) filter.price_per_night.$lte = parseFloat(price_max);
        }

        if (capacity_min) {
            filter.capacity = { $gte: parseInt(capacity_min) };
        }

        const rooms = await Room.find(filter);

        res.json({
            success: true,
            data: { rooms }
        });
    } catch (error) {
        console.error('Error fetching hotel rooms:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching hotel rooms',
            error: error.message
        });
    }
});
*/

// Basic public endpoints
router.get("/", getPublicHotels);
// New aggregated rooms endpoint used by frontend browse page
router.get("/rooms", getAllPublicRooms);
router.get("/:id", getPublicHotelById);
router.get("/:hotelId/rooms", getPublicRoomsByHotelId);
router.get("/:hotelId/packages", getPublicHotelPackages);

export default router;
