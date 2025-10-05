import User from '../../models/Auth/User.Model.js';
import Room from '../../models/Hotel/Room.model.js';
import mongoose from 'mongoose';

/**
 * Get public hotels list
 */
export const getPublicHotels = async (req, res) => {
    try {
        const {
            search = '',
            location = '',
            price_min,
            price_max,
            amenities = '',
            sort_by = 'rating',
            sort_order = 'desc',
            page = 1,
            limit = 10
        } = req.query;

        const pageNum = parseInt(page);
        const pageSize = parseInt(limit);
        const skip = (pageNum - 1) * pageSize;

        // Build filters
        const filter = { primary_role: 'hotel_manager' };

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { hotel_name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        // Sort
        const sortOptions = {};
        sortOptions[sort_by === 'price' ? 'average_price' : sort_by] = sort_order === 'desc' ? -1 : 1;

        // Get hotels
        const hotels = await User.find(filter)
            .select('_id name hotel_name profile_picture location average_rating description total_rooms amenities')
            .sort(sortOptions)
            .skip(skip)
            .limit(pageSize);

        const totalCount = await User.countDocuments(filter);

        // Get room price ranges for each hotel
        const hotelsWithPrices = await Promise.all(hotels.map(async (hotel) => {
            const hotelObj = hotel.toObject();

            try {
                const rooms = await Room.find({ hotel_manager_id: hotel._id });

                if (rooms && rooms.length > 0) {
                    const prices = rooms.map(room => room.price_per_night);
                    hotelObj.price_min = Math.min(...prices);
                    hotelObj.price_max = Math.max(...prices);
                    hotelObj.rooms_count = rooms.length;
                } else {
                    hotelObj.price_min = 0;
                    hotelObj.price_max = 0;
                    hotelObj.rooms_count = 0;
                }
            } catch (roomError) {
                console.error('Error fetching room prices:', roomError);
                hotelObj.price_min = 0;
                hotelObj.price_max = 0;
                hotelObj.rooms_count = 0;
            }

            return hotelObj;
        }));

        res.status(200).json({
            success: true,
            data: hotelsWithPrices,
            pagination: {
                current_page: pageNum,
                total_pages: Math.ceil(totalCount / pageSize),
                total_count: totalCount,
                page_size: pageSize
            }
        });
    } catch (error) {
        console.error('Error fetching hotels:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch hotels',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get public hotel by ID
 */
export const getPublicHotelById = async (req, res) => {
    try {
        const { hotelId } = req.params;

        // Check if hotelId is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(hotelId) || hotelId === 'rooms') {
            return res.status(400).json({
                success: false,
                message: `Invalid hotel ID format: "${hotelId}"`
            });
        }

        // Find the hotel
        const hotel = await User.findOne({
            _id: hotelId,
            primary_role: 'hotel_manager'
        }).select('-password -refresh_tokens -role -primary_role');

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: 'Hotel not found'
            });
        }

        // Get rooms for this hotel
        const rooms = await Room.find({ hotel_manager_id: hotelId, is_available: true });

        res.status(200).json({
            success: true,
            data: {
                hotel,
                rooms
            }
        });
    } catch (error) {
        console.error('Error getting hotel:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get hotel details',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get rooms for a specific hotel
 */
export const getPublicRoomsByHotel = async (req, res) => {
    try {
        const { hotelId } = req.params;
        const { is_available = true } = req.query;

        // Validate hotelId
        if (!mongoose.Types.ObjectId.isValid(hotelId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid hotel ID format'
            });
        }

        // Check if hotel exists
        const hotel = await User.findOne({
            _id: hotelId,
            primary_role: 'hotel_manager'
        });

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: 'Hotel not found'
            });
        }

        // Find rooms
        const filter = {
            hotel_manager_id: hotelId
        };

        // Only filter by availability if explicitly requested
        if (is_available === 'true' || is_available === true) {
            filter.is_available = true;
        } else if (is_available === 'false' || is_available === false) {
            filter.is_available = false;
        }

        const rooms = await Room.find(filter).sort({ price_per_night: 1 });

        res.status(200).json({
            success: true,
            data: {
                hotel_name: hotel.hotel_name || hotel.name,
                rooms_count: rooms.length,
                rooms
            }
        });
    } catch (error) {
        console.error('Error fetching hotel rooms:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch hotel rooms',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get hotel packages
 */
export const getPublicHotelPackages = async (req, res) => {
    try {
        const { hotelId } = req.params;

        // Validate hotelId
        if (!mongoose.Types.ObjectId.isValid(hotelId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid hotel ID format'
            });
        }

        // Here you would typically fetch packages from your packages collection
        // For now, we'll return a sample response
        res.status(200).json({
            success: true,
            data: {
                packages: []
            }
        });
    } catch (error) {
        console.error('Error fetching hotel packages:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch hotel packages',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get hotel reviews
 */
export const getPublicHotelReviews = async (req, res) => {
    try {
        const { hotelId } = req.params;

        // Validate hotelId
        if (!mongoose.Types.ObjectId.isValid(hotelId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid hotel ID format'
            });
        }

        // Here you would typically fetch reviews from your reviews collection
        // For now, we'll return a sample response
        res.status(200).json({
            success: true,
            data: {
                reviews: []
            }
        });
    } catch (error) {
        console.error('Error fetching hotel reviews:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch hotel reviews',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

export default {
    getPublicHotels,
    getPublicHotelById,
    getPublicRoomsByHotel,
    getPublicHotelPackages,
    getPublicHotelReviews
};

