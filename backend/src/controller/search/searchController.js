/**
 * Search controller for providers
 * Handles searching and filtering of food providers, tour guides, event managers, and hotel managers
 */

import mongoose from 'mongoose';
import User from '../../models/Auth/User.Model.js';
import Event from '../../models/EventManager/EventModel.js';
import HotelRoom from '../../models/HotelManager/HotelRoomModel.js';
import TripPackage from '../../models/TourGuide/TripPackage.model.js';
import { getFileUrl } from '../../middleware/upload.js';

/**
 * Search for providers by type with filters
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const searchProviders = async (req, res) => {
    try {
        const {
            provider_type,
            search_query,
            location,
            sort_by = 'rating',
            min_rating,
            page = 1,
            limit = 10,
            // Event-specific filters
            event_type,
            date_from,
            date_to,
            price_range,
            // Hotel-specific filters
            room_type,
            check_in,
            check_out,
            guests,
            // Food-specific filters
            cuisine_type,
            dietary_preference,
            // Tour guide-specific filters
            tour_type,
            duration,
            group_size
        } = req.query;

        // Build base query for providers
        const query = {
            is_verified: true,
            is_active: true
        };

        // Filter by provider type
        if (provider_type && provider_type !== 'all') {
            query[`roles.${provider_type}`] = { $exists: true };
        }

        // Filter by location if provided
        if (location) {
            query.location = new RegExp(location, 'i');
        }

        // Filter by search query
        if (search_query) {
            query.$or = [
                { name: new RegExp(search_query, 'i') },
                { business_name: new RegExp(search_query, 'i') },
                { bio: new RegExp(search_query, 'i') }
            ];
        }

        // Filter by minimum rating
        if (min_rating && !isNaN(min_rating)) {
            query.average_rating = { $gte: parseFloat(min_rating) };
        }

        // Configure pagination
        const pageNum = parseInt(page);
        const pageSize = parseInt(limit);
        const skip = (pageNum - 1) * pageSize;

        // Set up sorting options
        let sortOptions = {};
        switch (sort_by) {
            case 'rating':
                sortOptions = { average_rating: -1 };
                break;
            case 'price_low':
                // For price sorting, handled specially after fetching providers
                sortOptions = { name: 1 }; // Default sort
                break;
            case 'price_high':
                // For price sorting, handled specially after fetching providers
                sortOptions = { name: 1 }; // Default sort
                break;
            case 'popularity':
                sortOptions = { total_reviews: -1 };
                break;
            case 'date':
                sortOptions = { createdAt: -1 };
                break;
            default:
                sortOptions = { average_rating: -1 };
        }

        // Get providers with pagination
        const providers = await User.find(query)
            .select('name email profile_picture business_name roles average_rating total_reviews location bio createdAt')
            .sort(sortOptions)
            .skip(skip)
            .limit(pageSize);

        // Count total matching providers
        const totalProviders = await User.countDocuments(query);

        // For event managers, apply additional filtering
        if (provider_type === 'event_manager') {
            // Gather event manager IDs to filter events
            const eventManagerIds = providers.map(provider => provider._id);

            // Build event query
            const eventQuery = {
                manager_id: { $in: eventManagerIds },
                is_public: true
            };

            // Filter by event type
            if (event_type) {
                eventQuery.event_type = event_type;
            }

            // Filter by date range
            if (date_from || date_to) {
                eventQuery.event_date = {};
                if (date_from) {
                    eventQuery.event_date.$gte = new Date(date_from);
                }
                if (date_to) {
                    eventQuery.event_date.$lte = new Date(date_to);
                }
            }

            // Filter by price range
            if (price_range) {
                const [min, max] = price_range.split('-').map(Number);
                if (!isNaN(min) && !isNaN(max)) {
                    eventQuery.ticket_price = { $gte: min, $lte: max };
                }
            }

            // Get filtered events
            const events = await Event.find(eventQuery)
                .select('manager_id title event_date event_type location ticket_price cover_image capacity sold_tickets')
                .populate('manager_id', 'name business_name profile_picture')
                .lean();

            // Group events by manager
            const eventsByManager = events.reduce((acc, event) => {
                const managerId = event.manager_id._id.toString();
                if (!acc[managerId]) {
                    acc[managerId] = [];
                }
                acc[managerId].push(event);
                return acc;
            }, {});

            // Add events to each provider
            providers.forEach(provider => {
                const providerId = provider._id.toString();
                provider._doc.events = eventsByManager[providerId] || [];
            });

            // Apply special sorting if needed based on events
            if (sort_by === 'price_low' || sort_by === 'price_high') {
                providers.sort((a, b) => {
                    const aEvents = a._doc.events || [];
                    const bEvents = b._doc.events || [];

                    // Find minimum price for each provider's events
                    const aMinPrice = aEvents.length > 0 ?
                        Math.min(...aEvents.map(e => e.ticket_price || Infinity)) : Infinity;
                    const bMinPrice = bEvents.length > 0 ?
                        Math.min(...bEvents.map(e => e.ticket_price || Infinity)) : Infinity;

                    return sort_by === 'price_low' ? aMinPrice - bMinPrice : bMinPrice - aMinPrice;
                });
            } else if (sort_by === 'date') {
                providers.sort((a, b) => {
                    const aEvents = a._doc.events || [];
                    const bEvents = b._doc.events || [];

                    // Find earliest event for each provider
                    const aEarliestDate = aEvents.length > 0 ?
                        Math.min(...aEvents.map(e => e.event_date ? new Date(e.event_date).getTime() : Infinity)) : Infinity;
                    const bEarliestDate = bEvents.length > 0 ?
                        Math.min(...bEvents.map(e => e.event_date ? new Date(e.event_date).getTime() : Infinity)) : Infinity;

                    return aEarliestDate - bEarliestDate;
                });
            }
        }
        // Similarly handle hotel_manager, food_provider, and tour_guide filters
        // ...existing code...

        // Return filtered providers
        res.status(200).json({
            success: true,
            count: providers.length,
            total: totalProviders,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(totalProviders / pageSize),
                pageSize: pageSize
            },
            data: providers
        });
    } catch (error) {
        console.error('Error searching providers:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching providers',
            error: error.message
        });
    }
};

/**
 * Get provider details by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProviderDetails = async (req, res) => {
    try {
        const { providerId } = req.params;
        console.log('Fetching provider details for ID:', providerId);

        if (!providerId) {
            return res.status(400).json({
                success: false,
                message: 'Provider ID is required'
            });
        }

        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(providerId)) {
            console.log('Invalid ObjectId format:', providerId);
            return res.status(400).json({
                success: false,
                message: 'Invalid provider ID format'
            });
        }

        console.log('Searching for provider with ObjectId:', providerId);

        // First, try to find any user with this ID
        const anyUser = await User.findById(providerId).select('-password_hash -reset_password_token -email_verification_token');
        console.log('Any user found:', anyUser ? 'Yes' : 'No');
        if (anyUser) {
            console.log('User details:', {
                id: anyUser._id,
                name: anyUser.name,
                primary_role: anyUser.primary_role,
                is_active: anyUser.is_active
            });
        }

        const provider = await User.findOne({
            _id: providerId,
            primary_role: { $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] },
            is_active: true
        }).select('-password_hash -reset_password_token -email_verification_token');

        console.log('Provider found:', provider ? 'Yes' : 'No');

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found or not active'
            });
        }

        // Simple provider formatting without complex dynamic imports
        const formattedProvider = {
            id: provider._id,
            name: provider.name,
            email: provider.email,
            contact_number: provider.contact_number,
            profile_picture: provider.profile_picture ? getFileUrl(provider.profile_picture) : '',
            primary_role: provider.primary_role,
            business_name: provider.business_name || provider.name,
            bio: provider.bio || '',
            location: provider.location || '',
            average_rating: provider.average_rating || 4.5,
            total_reviews: provider.total_reviews || 0,
            verification_status: provider.verification_status || 'pending',
            created_at: provider.createdAt || provider.created_at,
            roles: provider.roles || {}
        };

        console.log('Returning provider data:', formattedProvider.name);

        res.status(200).json({
            success: true,
            data: formattedProvider
        });

    } catch (error) {
        console.error('Get provider details error:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error fetching provider details',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get providers by category with featured providers
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProvidersByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const { featured = false, limit = 6 } = req.query;

        const validCategories = ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'];
        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category'
            });
        }

        const filter = {
            primary_role: category,
            is_active: true,
            verification_status: 'verified'
        };

        let query = User.find(filter)
            .select('-password_hash -reset_password_token -email_verification_token')
            .limit(parseInt(limit));

        // If featured, sort by some criteria (for now, by creation date)
        if (featured === 'true') {
            query = query.sort({ createdAt: -1 });
        }

        const providers = await query;
        const formattedProviders = providers.map(provider => formatProviderCard(provider));

        res.status(200).json({
            success: true,
            data: {
                category,
                providers: formattedProviders,
                count: providers.length
            }
        });

    } catch (error) {
        console.error('Get providers by category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching providers by category',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get search suggestions
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getSearchSuggestions = async (req, res) => {
    try {
        const { query, type = 'all' } = req.query;

        if (!query || query.length < 2) {
            return res.status(200).json({
                success: true,
                data: { suggestions: [] }
            });
        }

        const suggestions = [];

        // Get provider name suggestions
        const nameMatches = await User.find({
            primary_role: { $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] },
            is_active: true,
            verification_status: 'verified',
            name: { $regex: query, $options: 'i' }
        })
            .select('name primary_role')
            .limit(5);

        nameMatches.forEach(match => {
            suggestions.push({
                type: 'provider',
                text: match.name,
                category: match.primary_role
            });
        });

        // Get business name suggestions for food providers
        const businessMatches = await User.find({
            primary_role: 'food_provider',
            is_active: true,
            verification_status: 'verified',
            'roles.food_provider.business_name': { $regex: query, $options: 'i' }
        })
            .select('roles.food_provider.business_name')
            .limit(3);

        businessMatches.forEach(match => {
            if (match.roles?.food_provider?.business_name) {
                suggestions.push({
                    type: 'business',
                    text: match.roles.food_provider.business_name,
                    category: 'food_provider'
                });
            }
        });

        res.status(200).json({
            success: true,
            data: {
                suggestions: suggestions.slice(0, 10)
            }
        });

    } catch (error) {
        console.error('Get search suggestions error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching search suggestions',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

// Helper functions

/**
 * Format provider for card display
 * @param {Object} provider - Provider user object
 * @returns {Object} Formatted provider card
 */
function formatProviderCard(provider) {
    const role = provider.primary_role;
    const roleData = provider.roles?.[role] || {};

    const baseCard = {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        contact_number: provider.contact_number,
        profile_picture: provider.profile_picture ? getFileUrl(provider.profile_picture) : '',
        role,
        verification_status: provider.verification_status,
        created_at: provider.createdAt || provider.created_at,
        rating: 4.5, // Mock rating for now
        total_reviews: Math.floor(Math.random() * 100) + 10 // Mock reviews
    };

    // Add role-specific data
    switch (role) {
        case 'food_provider':
            return {
                ...baseCard,
                business_name: roleData.business_name || provider.name,
                description: roleData.description || '',
                cuisine_type: roleData.cuisine_type || [],
                delivery_areas: roleData.delivery_areas || [],
                price_range: getPriceRange(role),
                category: 'Food & Dining'
            };

        case 'tour_guide':
            return {
                ...baseCard,
                experience_level: roleData.experience_level || 'beginner',
                bio: roleData.bio || '',
                languages_spoken: roleData.languages_spoken || [],
                specializations: roleData.specializations || [],
                hourly_rate: roleData.hourly_rate || 0,
                price_range: getPriceRange(role, roleData.hourly_rate),
                category: 'Tours & Guides'
            };

        case 'event_manager':
            return {
                ...baseCard,
                organization_name: roleData.organization_name || provider.name,
                description: roleData.description || '',
                event_categories: roleData.event_categories || [],
                price_range: getPriceRange(role),
                category: 'Events & Entertainment'
            };

        case 'hotel_manager':
            return {
                ...baseCard,
                hotel_name: roleData.hotel_name || provider.name,
                description: roleData.description || '',
                facilities: roleData.facilities || [],
                price_range: getPriceRange(role),
                category: 'Hotels & Accommodation'
            };

        default:
            return baseCard;
    }
}

/**
 * Format provider for detailed view
 * @param {Object} provider - Provider user object
 * @returns {Object} Formatted provider details
 */
async function formatProviderDetails(provider) {
    const card = formatProviderCard(provider);
    const role = provider.primary_role;
    const roleData = provider.roles?.[role] || {};

    // Get provider-specific items
    let items = [];
    try {
        switch (role) {
            case 'food_provider':
                // Import FoodItem model dynamically to avoid circular imports
                const FoodItem = (await import('../../models/FoodItem.Model.js')).default;
                items = await FoodItem.find({ provider_id: provider._id, is_active: true })
                    .select('name description price category image_url ingredients dietary_info')
                    .limit(10)
                    .lean();
                break;

            case 'hotel_manager':
                // Get hotel rooms - assuming there's a Room model
                try {
                    const Room = (await import('../../models/Hotel_Manager/Room.model.js')).default;
                    items = await Room.find({ hotel_manager_id: provider._id, is_available: true })
                        .select('room_type price_per_night capacity amenities images')
                        .limit(10)
                        .lean();
                } catch (e) {
                    // If Room model doesn't exist, show mock rooms
                    items = [
                        {
                            room_type: 'Standard Room',
                            price_per_night: 150,
                            capacity: 2,
                            amenities: ['WiFi', 'TV', 'Air Conditioning']
                        },
                        {
                            room_type: 'Deluxe Room',
                            price_per_night: 200,
                            capacity: 3,
                            amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar']
                        }
                    ];
                }
                break;

            case 'event_manager':
                // Get events
                try {
                    const Event = (await import('../../models/Events/Event.model.js')).default;
                    items = await Event.find({ organizer_id: provider._id, status: 'active' })
                        .select('title description price date_time location category max_participants')
                        .limit(10)
                        .lean();
                } catch (e) {
                    // If Event model doesn't exist, show mock events
                    items = [
                        {
                            title: 'Cultural Festival',
                            description: 'Experience local culture and traditions',
                            price: 50,
                            category: 'Cultural',
                            max_participants: 100
                        },
                        {
                            title: 'Adventure Tour',
                            description: 'Exciting outdoor adventure experience',
                            price: 80,
                            category: 'Adventure',
                            max_participants: 20
                        }
                    ];
                }
                break;

            case 'tour_guide':
                // Get tour packages or popular destinations
                items = [
                    {
                        title: 'City Walking Tour',
                        description: 'Explore the historic city center',
                        duration: '3 hours',
                        price: roleData.hourly_rate * 3,
                        group_size: '1-8 people'
                    },
                    {
                        title: 'Cultural Heritage Tour',
                        description: 'Discover local culture and traditions',
                        duration: '4 hours',
                        price: roleData.hourly_rate * 4,
                        group_size: '1-6 people'
                    }
                ];
                break;
        }
    } catch (error) {
        console.error('Error fetching provider items:', error);
        items = [];
    }

    return {
        ...card,
        items: items || [],
        items_count: items?.length || 0,
        full_details: {
            license_number: roleData.license_number || '',
            approval_status: roleData.approval_status || 'pending',
            approval_date: roleData.approval_date,
            verification_documents: roleData.verification_documents
                ? roleData.verification_documents.map(doc => getFileUrl(doc))
                : [],
            last_login: provider.last_login,
            member_since: provider.createdAt || provider.created_at
        }
    };
}

/**
 * Get price range category
 * @param {String} role - Provider role
 * @param {Number} hourlyRate - Hourly rate for tour guides
 * @returns {String} Price range category
 */
function getPriceRange(role, hourlyRate = 0) {
    switch (role) {
        case 'tour_guide':
            if (hourlyRate < 20) return 'low';
            if (hourlyRate < 50) return 'medium';
            return 'high';
        case 'food_provider':
            return ['low', 'medium', 'high'][Math.floor(Math.random() * 3)];
        case 'event_manager':
            return ['medium', 'high'][Math.floor(Math.random() * 2)];
        case 'hotel_manager':
            return ['low', 'medium', 'high'][Math.floor(Math.random() * 3)];
        default:
            return 'medium';
    }
}

/**
 * Get provider items (food items, rooms, events, etc.)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProviderItems = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { page = 1, limit = 20, category } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Find provider
        const provider = await User.findOne({
            _id: providerId,
            primary_role: { $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] },
            is_active: true,
            verification_status: 'verified'
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const role = provider.primary_role;
        let items = [];
        let totalCount = 0;

        try {
            switch (role) {
                case 'food_provider':
                    const FoodItem = (await import('../../models/FoodItem.Model.js')).default;
                    let foodFilter = { provider_id: provider._id, is_active: true };
                    if (category) {
                        foodFilter.category = category;
                    }

                    [items, totalCount] = await Promise.all([
                        FoodItem.find(foodFilter)
                            .select('name description price category image_url ingredients dietary_info')
                            .skip(skip)
                            .limit(pageSize)
                            .lean(),
                        FoodItem.countDocuments(foodFilter)
                    ]);
                    break;

                case 'hotel_manager':
                    try {
                        const Room = (await import('../../models/Hotel_Manager/Room.model.js')).default;
                        let roomFilter = { hotel_manager_id: provider._id, is_available: true };
                        if (category) {
                            roomFilter.room_type = category;
                        }

                        [items, totalCount] = await Promise.all([
                            Room.find(roomFilter)
                                .select('room_type price_per_night capacity amenities images description')
                                .skip(skip)
                                .limit(pageSize)
                                .lean(),
                            Room.countDocuments(roomFilter)
                        ]);
                    } catch (e) {
                        // Mock room data if model doesn't exist
                        items = [
                            {
                                room_type: 'Standard Room',
                                price_per_night: 150,
                                capacity: 2,
                                amenities: ['WiFi', 'TV', 'Air Conditioning'],
                                description: 'Comfortable standard room with modern amenities'
                            },
                            {
                                room_type: 'Deluxe Room',
                                price_per_night: 200,
                                capacity: 3,
                                amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
                                description: 'Spacious deluxe room with premium amenities'
                            },
                            {
                                room_type: 'Suite',
                                price_per_night: 300,
                                capacity: 4,
                                amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Balcony'],
                                description: 'Luxurious suite with separate living area'
                            }
                        ];
                        totalCount = items.length;
                        items = items.slice(skip, skip + pageSize);
                    }
                    break;

                case 'event_manager':
                    try {
                        const Event = (await import('../../models/Events/Event.model.js')).default;
                        let eventFilter = { organizer_id: provider._id, status: 'active' };
                        if (category) {
                            eventFilter.category = category;
                        }

                        [items, totalCount] = await Promise.all([
                            Event.find(eventFilter)
                                .select('title description price date_time location category max_participants image_url')
                                .skip(skip)
                                .limit(pageSize)
                                .lean(),
                            Event.countDocuments(eventFilter)
                        ]);
                    } catch (e) {
                        // Mock event data if model doesn't exist
                        items = [
                            {
                                title: 'Cultural Festival',
                                description: 'Experience local culture and traditions',
                                price: 50,
                                category: 'Cultural',
                                max_participants: 100,
                                date_time: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                                location: 'City Center'
                            },
                            {
                                title: 'Adventure Tour',
                                description: 'Exciting outdoor adventure experience',
                                price: 80,
                                category: 'Adventure',
                                max_participants: 20,
                                date_time: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                                location: 'Mountain Trail'
                            },
                            {
                                title: 'Food Tasting Event',
                                description: 'Sample the best local cuisine',
                                price: 35,
                                category: 'Food',
                                max_participants: 50,
                                date_time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
                                location: 'Local Market'
                            }
                        ];
                        totalCount = items.length;
                        items = items.slice(skip, skip + pageSize);
                    }
                    break;

                case 'tour_guide':
                    const roleData = provider.roles?.tour_guide || {};
                    // Generate tour packages based on specializations
                    const specializations = roleData.specializations || ['City Tours', 'Cultural Tours'];
                    items = specializations.map((spec, index) => ({
                        id: `tour_${index}`,
                        title: `${spec} Experience`,
                        description: `Professional ${spec.toLowerCase()} with experienced guide`,
                        duration: `${2 + index} hours`,
                        price: (roleData.hourly_rate || 25) * (2 + index),
                        group_size: '1-8 people',
                        specialization: spec,
                        includes: ['Professional guide', 'Local insights', 'Photo opportunities']
                    }));
                    totalCount = items.length;
                    items = items.slice(skip, skip + pageSize);
                    break;

                default:
                    items = [];
                    totalCount = 0;
            }
        } catch (error) {
            console.error('Error fetching provider items:', error);
            items = [];
            totalCount = 0;
        }

        res.status(200).json({
            success: true,
            data: {
                provider: {
                    id: provider._id,
                    name: provider.name,
                    role: provider.primary_role,
                    business_name: provider.roles?.[role]?.business_name || provider.name
                },
                items,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize,
                    hasNextPage: pageNum < Math.ceil(totalCount / pageSize),
                    hasPrevPage: pageNum > 1
                }
            }
        });

    } catch (error) {
        console.error('Get provider items error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching provider items',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

export default {
    searchProviders,
    getProviderDetails,
    getProvidersByCategory,
    getSearchSuggestions,
    getProviderItems
};