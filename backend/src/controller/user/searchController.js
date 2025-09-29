import User from '../../models/Auth/User.Model.js';
//import FoodItem from '../../models/FoodItem.Model.js';
 
import Event from '../../models/Event.Mode';
import FoodItem from '../../models/FoodItem.Model.js';
import Hotel from '../../models/Hotel.Model.js';


// Helper function to calculate distance between two points
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

// Search tour guides
export const searchTourGuides = async (req, res) => {
    try {
        const { page = 1, limit = 20, specialization, language, rating_min, price_max } = req.query;
        const { location, dateRange } = req;

        let query = {
            primary_role: 'tour_guide',
            'roles.tour_guide.approval_status': 'approved',
            is_active: true
        };

        // Add specialization filter
        if (specialization) {
            query['roles.tour_guide.specializations'] = { $in: [specialization] };
        }

        // Add language filter
        if (language) {
            query['roles.tour_guide.languages'] = { $in: [language] };
        }

        // Add price filter
        if (price_max) {
            query['roles.tour_guide.hourly_rate'] = { $lte: parseFloat(price_max) };
        }

        // Add rating filter
        if (rating_min) {
            query['roles.tour_guide.rating'] = { $gte: parseFloat(rating_min) };
        }

        let tourGuides = await User.find(query)
            .select('name email contact_number profile_picture roles.tour_guide location')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ 'roles.tour_guide.rating': -1 });

        // Filter by location if provided
        if (location) {
            tourGuides = tourGuides.filter(guide => {
                if (guide.location && guide.location.coordinates) {
                    const distance = calculateDistance(
                        location.latitude,
                        location.longitude,
                        guide.location.coordinates[1],
                        guide.location.coordinates[0]
                    );
                    return distance <= location.radius;
                }
                return false;
            });
        }

        // Filter by availability if date range provided
        if (dateRange && (dateRange.start_date || dateRange.end_date)) {
            // Add availability check logic here
            tourGuides = tourGuides.filter(guide => {
                // Implement availability check based on bookings
                return true; // Placeholder
            });
        }

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_count: total,
                limit: parseInt(limit)
            },
            data: tourGuides.map(guide => ({
                id: guide._id,
                name: guide.name,
                email: guide.email,
                contact_number: guide.contact_number,
                profile_picture: guide.profile_picture,
                specializations: guide.roles.tour_guide.specializations,
                languages: guide.roles.tour_guide.languages,
                hourly_rate: guide.roles.tour_guide.hourly_rate,
                rating: guide.roles.tour_guide.rating || 0,
                reviews_count: guide.roles.tour_guide.reviews_count || 0,
                experience_years: guide.roles.tour_guide.experience_years,
                location: guide.location,
                distance: location && guide.location ? calculateDistance(
                    location.latitude,
                    location.longitude,
                    guide.location.coordinates[1],
                    guide.location.coordinates[0]
                ) : null
            }))
        });
    } catch (error) {
        console.error('Search tour guides error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching tour guides'
        });
    }
};

// Search food providers
export const searchFoodProviders = async (req, res) => {
    try {
        const { page = 1, limit = 20, cuisine_type, rating_min, price_max } = req.query;
        const { location } = req;

        let query = {
            primary_role: 'food_provider',
            'roles.food_provider.approval_status': 'approved',
            is_active: true
        };

        let foodProviders = await User.find(query)
            .select('name email contact_number profile_picture roles.food_provider location')
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Get food items for each provider
        const providersWithItems = await Promise.all(
            foodProviders.map(async (provider) => {
                let itemQuery = { provider_id: provider._id, is_available: true };

                if (cuisine_type) {
                    itemQuery.category = cuisine_type;
                }

                if (price_max) {
                    itemQuery.price = { $lte: parseFloat(price_max) };
                }

                const items = await FoodItem.find(itemQuery).limit(5);

                return {
                    ...provider.toObject(),
                    sample_items: items,
                    total_items: await FoodItem.countDocuments({ provider_id: provider._id, is_available: true })
                };
            })
        );

        // Filter by location
        let filteredProviders = providersWithItems;
        if (location) {
            filteredProviders = providersWithItems.filter(provider => {
                if (provider.location && provider.location.coordinates) {
                    const distance = calculateDistance(
                        location.latitude,
                        location.longitude,
                        provider.location.coordinates[1],
                        provider.location.coordinates[0]
                    );
                    return distance <= location.radius;
                }
                return false;
            });
        }

        res.json({
            success: true,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(filteredProviders.length / limit),
                total_count: filteredProviders.length,
                limit: parseInt(limit)
            },
            data: filteredProviders.map(provider => ({
                id: provider._id,
                name: provider.name,
                email: provider.email,
                contact_number: provider.contact_number,
                profile_picture: provider.profile_picture,
                cuisine_types: provider.roles.food_provider.cuisine_types || [],
                rating: provider.roles.food_provider.rating || 0,
                reviews_count: provider.roles.food_provider.reviews_count || 0,
                location: provider.location,
                sample_items: provider.sample_items,
                total_items: provider.total_items,
                distance: location && provider.location ? calculateDistance(
                    location.latitude,
                    location.longitude,
                    provider.location.coordinates[1],
                    provider.location.coordinates[0]
                ) : null
            }))
        });
    } catch (error) {
        console.error('Search food providers error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching food providers'
        });
    }
};

// Search events
export const searchEvents = async (req, res) => {
    try {
        const { page = 1, limit = 20, category, price_max } = req.query;
        const { location, dateRange } = req;

        let query = { is_active: true };

        if (category) {
            query.category = category;
        }

        if (price_max) {
            query.price = { $lte: parseFloat(price_max) };
        }

        if (dateRange) {
            if (dateRange.start_date) {
                query.event_date = { $gte: dateRange.start_date };
            }
            if (dateRange.end_date) {
                query.event_date = { ...query.event_date, $lte: dateRange.end_date };
            }
        }

        let events = await Event.find(query)
            .populate('organizer_id', 'name contact_number profile_picture')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ event_date: 1 });

        // Filter by location
        if (location) {
            events = events.filter(event => {
                if (event.location && event.location.coordinates) {
                    const distance = calculateDistance(
                        location.latitude,
                        location.longitude,
                        event.location.coordinates[1],
                        event.location.coordinates[0]
                    );
                    return distance <= location.radius;
                }
                return false;
            });
        }

        const total = await Event.countDocuments(query);

        res.json({
            success: true,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_count: total,
                limit: parseInt(limit)
            },
            data: events
        });
    } catch (error) {
        console.error('Search events error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching events'
        });
    }
};

// Search hotels
export const searchHotels = async (req, res) => {
    try {
        const { page = 1, limit = 20, rating_min, price_max, amenities } = req.query;
        const { location, dateRange } = req;

        let query = {
            primary_role: 'hotel_manager',
            'roles.hotel_manager.approval_status': 'approved',
            is_active: true
        };

        let hotels = await User.find(query)
            .select('name email contact_number profile_picture roles.hotel_manager location')
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Filter by location
        if (location) {
            hotels = hotels.filter(hotel => {
                if (hotel.location && hotel.location.coordinates) {
                    const distance = calculateDistance(
                        location.latitude,
                        location.longitude,
                        hotel.location.coordinates[1],
                        hotel.location.coordinates[0]
                    );
                    return distance <= location.radius;
                }
                return false;
            });
        }

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            pagination: {
                current_page: parseInt(page),
                total_pages: Math.ceil(total / limit),
                total_count: total,
                limit: parseInt(limit)
            },
            data: hotels.map(hotel => ({
                id: hotel._id,
                name: hotel.name,
                email: hotel.email,
                contact_number: hotel.contact_number,
                profile_picture: hotel.profile_picture,
                hotel_name: hotel.roles.hotel_manager.hotel_name,
                star_rating: hotel.roles.hotel_manager.star_rating,
                amenities: hotel.roles.hotel_manager.amenities || [],
                room_types: hotel.roles.hotel_manager.room_types || [],
                location: hotel.location,
                distance: location && hotel.location ? calculateDistance(
                    location.latitude,
                    location.longitude,
                    hotel.location.coordinates[1],
                    hotel.location.coordinates[0]
                ) : null
            }))
        });
    } catch (error) {
        console.error('Search hotels error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching hotels'
        });
    }
};

// Get provider details
export const getProviderDetails = async (req, res) => {
    try {
        const { providerId } = req.params;

        const provider = await User.findById(providerId)
            .select('name email contact_number profile_picture primary_role roles location');

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        res.json({
            success: true,
            data: provider
        });
    } catch (error) {
        console.error('Get provider details error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching provider details'
        });
    }
};
