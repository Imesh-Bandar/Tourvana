import User from '../../models/Auth/User.Model.js';
import Event from '../../models/Events/Event.Model.js';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import mongoose from 'mongoose';

/**
 * Search and filter food providers
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchFoodProviders = async (req, res) => {
    try {
        const { 
            location, 
            cuisine_type, 
            min_price, 
            max_price, 
            dietary_info, 
            search_term,
            page = 1,
            limit = 10
        } = req.query;

        // Build query for food providers
        const query = {
            primary_role: 'food_provider',
            'roles.food_provider.approval_status': 'approved',
            is_active: true
        };

        // Add location filter if provided
        if (location) {
            query['roles.food_provider.delivery_areas'] = { $in: [new RegExp(location, 'i')] };
        }

        // Add cuisine type filter if provided
        if (cuisine_type) {
            query['roles.food_provider.cuisine_type'] = { $in: [new RegExp(cuisine_type, 'i')] };
        }

        // Add search term filter
        if (search_term) {
            query.$or = [
                { name: { $regex: search_term, $options: 'i' } },
                { 'roles.food_provider.business_name': { $regex: search_term, $options: 'i' } },
                { 'roles.food_provider.description': { $regex: search_term, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        // Get food providers
        const foodProviders = await User.find(query)
            .select('-password_hash')
            .skip(skip)
            .limit(parseInt(limit))
            .populate('roles.food_provider');

        // Get food items for each provider with filters
        const providersWithItems = await Promise.all(
            foodProviders.map(async (provider) => {
                const foodItemQuery = {
                    provider_id: provider._id,
                    is_available: true
                };

                // Add price filters
                if (min_price || max_price) {
                    foodItemQuery.price = {};
                    if (min_price) foodItemQuery.price.$gte = parseFloat(min_price);
                    if (max_price) foodItemQuery.price.$lte = parseFloat(max_price);
                }

                // Add dietary info filter
                if (dietary_info) {
                    foodItemQuery.dietary_info = { $in: dietary_info.split(',') };
                }

                const foodItems = await FoodItem.find(foodItemQuery)
                    .select('-provider_id')
                    .limit(20);

                return {
                    ...provider.toObject(),
                    food_items: foodItems
                };
            })
        );

        // Get total count for pagination
        const totalCount = await User.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                providers: providersWithItems,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(totalCount / limit),
                    total_count: totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Food provider search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching food providers',
            error: error.message
        });
    }
};

/**
 * Search and filter events
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchEvents = async (req, res) => {
    try {
        const { 
            location, 
            category, 
            min_price, 
            max_price, 
            event_date,
            search_term,
            page = 1,
            limit = 10
        } = req.query;

        // Build query for events
        const query = {
            is_active: true
        };

        // Add location filter if provided
        if (location) {
            // This would need to be implemented based on your location model
            // For now, we'll search in event title and description
            query.$or = [
                { title: { $regex: location, $options: 'i' } },
                { description: { $regex: location, $options: 'i' } }
            ];
        }

        // Add category filter if provided
        if (category) {
            query.category = { $regex: category, $options: 'i' };
        }

        // Add price filters
        if (min_price || max_price) {
            query.price = {};
            if (min_price) query.price.$gte = parseFloat(min_price);
            if (max_price) query.price.$lte = parseFloat(max_price);
        }

        // Add date filter if provided
        if (event_date) {
            const startDate = new Date(event_date);
            const endDate = new Date(event_date);
            endDate.setDate(endDate.getDate() + 1);
            
            query.event_date = {
                $gte: startDate,
                $lt: endDate
            };
        }

        // Add search term filter
        if (search_term) {
            query.$or = [
                { title: { $regex: search_term, $options: 'i' } },
                { description: { $regex: search_term, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        // Get events with manager details
        const events = await Event.find(query)
            .populate('manager_id', 'name email profile_picture roles.event_manager')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ event_date: 1 });

        // Get total count for pagination
        const totalCount = await Event.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                events,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(totalCount / limit),
                    total_count: totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Event search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching events',
            error: error.message
        });
    }
};

/**
 * Search and filter hotels
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchHotels = async (req, res) => {
    try {
        const { 
            location, 
            room_type, 
            min_price, 
            max_price, 
            check_in_date,
            check_out_date,
            guests,
            amenities,
            search_term,
            page = 1,
            limit = 10
        } = req.query;

        // Build query for hotels (users with hotel_manager role)
        const hotelQuery = {
            primary_role: 'hotel_manager',
            'roles.hotel_manager.approval_status': 'approved',
            is_active: true
        };

        // Add search term filter
        if (search_term) {
            hotelQuery.$or = [
                { name: { $regex: search_term, $options: 'i' } },
                { 'roles.hotel_manager.hotel_name': { $regex: search_term, $options: 'i' } },
                { 'roles.hotel_manager.description': { $regex: search_term, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        // Get hotel managers
        const hotelManagers = await User.find(hotelQuery)
            .select('-password_hash')
            .skip(skip)
            .limit(parseInt(limit));

        // Get rooms for each hotel with filters
        const hotelsWithRooms = await Promise.all(
            hotelManagers.map(async (manager) => {
                const roomQuery = {
                    manager_id: manager._id,
                    is_available: true
                };

                // Add room type filter
                if (room_type) {
                    roomQuery.room_type = room_type;
                }

                // Add price filters
                if (min_price || max_price) {
                    roomQuery.price_per_night = {};
                    if (min_price) roomQuery.price_per_night.$gte = parseFloat(min_price);
                    if (max_price) roomQuery.price_per_night.$lte = parseFloat(max_price);
                }

                // Add capacity filter
                if (guests) {
                    roomQuery.capacity = { $gte: parseInt(guests) };
                }

                // Add amenities filter
                if (amenities) {
                    roomQuery.amenities = { $in: amenities.split(',') };
                }

                // Add availability filter for date range
                if (check_in_date && check_out_date) {
                    const startDate = new Date(check_in_date);
                    const endDate = new Date(check_out_date);
                    
                    // Find rooms available for the entire date range
                    roomQuery.availability = {
                        $not: {
                            $elemMatch: {
                                date: {
                                    $gte: startDate,
                                    $lt: endDate
                                },
                                isBooked: true
                            }
                        }
                    };
                }

                const rooms = await Room.find(roomQuery)
                    .select('-manager_id')
                    .limit(20);

                return {
                    ...manager.toObject(),
                    rooms
                };
            })
        );

        // Get total count for pagination
        const totalCount = await User.countDocuments(hotelQuery);

        res.status(200).json({
            success: true,
            data: {
                hotels: hotelsWithRooms,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(totalCount / limit),
                    total_count: totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Hotel search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching hotels',
            error: error.message
        });
    }
};

/**
 * Search and filter tour guides
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchTourGuides = async (req, res) => {
    try {
        const { 
            location, 
            languages, 
            min_rate, 
            max_rate, 
            specializations,
            experience_level,
            search_term,
            page = 1,
            limit = 10
        } = req.query;

        // Build query for tour guides
        const query = {
            primary_role: 'tour_guide',
            'roles.tour_guide.approval_status': 'approved',
            is_active: true
        };

        // Add location filter if provided
        if (location) {
            // This would need to be implemented based on your location model
            // For now, we'll search in tour guide bio and specializations
            query.$or = [
                { 'roles.tour_guide.bio': { $regex: location, $options: 'i' } },
                { 'roles.tour_guide.specializations': { $in: [new RegExp(location, 'i')] } }
            ];
        }

        // Add language filter if provided
        if (languages) {
            query['roles.tour_guide.languages_spoken'] = { $in: languages.split(',') };
        }

        // Add rate filters
        if (min_rate || max_rate) {
            query['roles.tour_guide.hourly_rate'] = {};
            if (min_rate) query['roles.tour_guide.hourly_rate'].$gte = parseFloat(min_rate);
            if (max_rate) query['roles.tour_guide.hourly_rate'].$lte = parseFloat(max_rate);
        }

        // Add specializations filter
        if (specializations) {
            query['roles.tour_guide.specializations'] = { $in: specializations.split(',') };
        }

        // Add experience level filter
        if (experience_level) {
            query['roles.tour_guide.experience_level'] = experience_level;
        }

        // Add search term filter
        if (search_term) {
            query.$or = [
                { name: { $regex: search_term, $options: 'i' } },
                { 'roles.tour_guide.bio': { $regex: search_term, $options: 'i' } },
                { 'roles.tour_guide.specializations': { $in: [new RegExp(search_term, 'i')] } }
            ];
        }

        const skip = (page - 1) * limit;

        // Get tour guides
        const tourGuides = await User.find(query)
            .select('-password_hash')
            .skip(skip)
            .limit(parseInt(limit))
            .populate('roles.tour_guide');

        // Get total count for pagination
        const totalCount = await User.countDocuments(query);

        res.status(200).json({
            success: true,
            data: {
                tour_guides: tourGuides,
                pagination: {
                    current_page: parseInt(page),
                    total_pages: Math.ceil(totalCount / limit),
                    total_count: totalCount,
                    limit: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Tour guide search error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching tour guides',
            error: error.message
        });
    }
};

/**
 * Get all available filters for search
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getSearchFilters = async (req, res) => {
    try {
        const { type } = req.params;

        let filters = {};

        switch (type) {
            case 'food':
                // Get unique cuisine types
                const cuisineTypes = await User.distinct('roles.food_provider.cuisine_type', {
                    primary_role: 'food_provider',
                    'roles.food_provider.approval_status': 'approved'
                });

                // Get unique dietary info from food items
                const dietaryInfo = await FoodItem.distinct('dietary_info');

                filters = {
                    cuisine_types: cuisineTypes.filter(Boolean),
                    dietary_info: dietaryInfo.filter(Boolean),
                    categories: ['appetizer', 'main_course', 'dessert', 'beverage', 'snack']
                };
                break;

            case 'events':
                // Get unique event categories
                const categories = await Event.distinct('category', { is_active: true });
                filters = {
                    categories: categories.filter(Boolean)
                };
                break;

            case 'hotels':
                // Get unique room types
                const roomTypes = await Room.distinct('room_type', { is_available: true });
                
                // Get unique amenities
                const amenities = await Room.distinct('amenities', { is_available: true });
                
                filters = {
                    room_types: roomTypes.filter(Boolean),
                    amenities: amenities.filter(Boolean)
                };
                break;

            case 'tour_guides':
                // Get unique languages
                const languages = await User.distinct('roles.tour_guide.languages_spoken', {
                    primary_role: 'tour_guide',
                    'roles.tour_guide.approval_status': 'approved'
                });

                // Get unique specializations
                const specializations = await User.distinct('roles.tour_guide.specializations', {
                    primary_role: 'tour_guide',
                    'roles.tour_guide.approval_status': 'approved'
                });

                filters = {
                    languages: languages.flat().filter(Boolean),
                    specializations: specializations.flat().filter(Boolean),
                    experience_levels: ['beginner', 'intermediate', 'advanced', 'expert']
                };
                break;

            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid search type. Must be: food, events, hotels, or tour_guides'
                });
        }

        res.status(200).json({
            success: true,
            data: filters
        });

    } catch (error) {
        console.error('Get search filters error:', error);
        res.status(500).json({
            success: false,
            message: 'Error getting search filters',
            error: error.message
        });
    }
};