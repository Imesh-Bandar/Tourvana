/**
 * Search controller for providers
 * Handles searching and filtering of food providers, tour guides, event managers, and hotel managers
 */

import User from '../../models/Auth/User.Model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import { getFileUrl } from '../../middleware/upload.js';

/**
 * Search all providers with filters
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchProviders = async (req, res) => {
    try {
        const {
            provider_type, // Single provider type (legacy support)
            provider_types, // Array of provider types
            locations, // Array of locations
            ratings, // Array of minimum ratings
            date,
            search_query,
            min_rating = 0,
            max_rating = 5,
            price_range, // 'low', 'medium', 'high'
            page = 1,
            limit = 12,
            sort_by = 'created_at', // 'created_at', 'rating', 'price', 'name'
            sort_order = 'desc' // 'asc', 'desc'
        } = req.query;

        // Build base filter for providers only
        const baseFilter = {
            primary_role: { $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] },
            is_active: true,
            verification_status: 'verified'
        };

        // Add provider type filter - supports both legacy single type and new array of types
        if (provider_types) {
            // Convert to array if it's a string (single value from query param)
            const typesArray = Array.isArray(provider_types) ? provider_types : [provider_types];
            if (typesArray.length > 0) {
                baseFilter.primary_role = { $in: typesArray };
            }
        } else if (provider_type && provider_type !== 'all') {
            baseFilter.primary_role = provider_type;
        }

        // Add search query filter
        if (search_query) {
            baseFilter.$or = [
                { name: { $regex: search_query, $options: 'i' } },
                { email: { $regex: search_query, $options: 'i' } },
                { 'roles.food_provider.business_name': { $regex: search_query, $options: 'i' } },
                { 'roles.food_provider.description': { $regex: search_query, $options: 'i' } },
                { 'roles.tour_guide.bio': { $regex: search_query, $options: 'i' } },
                { 'roles.event_manager.organization_name': { $regex: search_query, $options: 'i' } },
                { 'roles.hotel_manager.hotel_name': { $regex: search_query, $options: 'i' } }
            ];
        }

        // Add location filter - support both legacy location param and new array
        if (locations) {
            // Convert to array if it's a string
            const locationsArray = Array.isArray(locations) ? locations : [locations];

            if (locationsArray.length > 0) {
                const locationQueries = [];

                locationsArray.forEach(loc => {
                    locationQueries.push(
                        { 'roles.food_provider.location': { $regex: loc, $options: 'i' } },
                        { 'roles.food_provider.delivery_areas': { $regex: loc, $options: 'i' } },
                        { 'roles.tour_guide.locations_served': { $regex: loc, $options: 'i' } },
                        { 'roles.event_manager.location': { $regex: loc, $options: 'i' } },
                        { 'roles.hotel_manager.location': { $regex: loc, $options: 'i' } },
                        { address: { $regex: loc, $options: 'i' } }
                    );
                });

                baseFilter.$or = baseFilter.$or || [];
                baseFilter.$or = [...baseFilter.$or, ...locationQueries];
            }
        } else if (location) {
            // Legacy support
            baseFilter.$or = baseFilter.$or || [];
            baseFilter.$or.push(
                { 'roles.food_provider.location': { $regex: location, $options: 'i' } },
                { 'roles.food_provider.delivery_areas': { $regex: location, $options: 'i' } },
                { 'roles.tour_guide.locations_served': { $regex: location, $options: 'i' } },
                { 'roles.event_manager.location': { $regex: location, $options: 'i' } },
                { 'roles.hotel_manager.location': { $regex: location, $options: 'i' } },
                { address: { $regex: location, $options: 'i' } }
            );
        }

        // Handle ratings filter
        if (ratings && (Array.isArray(ratings) || typeof ratings === 'string')) {
            const ratingsArray = Array.isArray(ratings) ? ratings : [ratings];
            if (ratingsArray.length > 0) {
                // Convert string ratings to numbers and filter out invalid values
                const validRatings = ratingsArray
                    .map(r => parseInt(r))
                    .filter(r => !isNaN(r) && r >= 1 && r <= 5);

                if (validRatings.length > 0) {
                    const minRatingValue = Math.min(...validRatings);
                    baseFilter.rating = { $gte: minRatingValue };
                }
            }
        } else if (min_rating) {
            // Legacy support
            baseFilter.rating = { $gte: parseFloat(min_rating) };
        }

        // Calculate pagination
        const pageNum = parseInt(page) || 1;
        const pageSize = Math.min(parseInt(limit) || 12, parseInt(process.env.MAX_PAGE_SIZE) || 50);
        const skip = (pageNum - 1) * pageSize;

        // Build sort object
        const sortObject = {};
        switch (sort_by) {
            case 'name':
                sortObject.name = sort_order === 'asc' ? 1 : -1;
                break;
            case 'rating':
                // For now, sort by created date as we don't have ratings yet
                sortObject.createdAt = sort_order === 'asc' ? 1 : -1;
                break;
            case 'price':
                sortObject['roles.tour_guide.hourly_rate'] = sort_order === 'asc' ? 1 : -1;
                break;
            default:
                sortObject.createdAt = sort_order === 'asc' ? 1 : -1;
        }

        // Execute search with pagination
        const [providers, totalCount] = await Promise.all([
            User.find(baseFilter)
                .select('-password_hash -reset_password_token -email_verification_token')
                .sort(sortObject)
                .skip(skip)
                .limit(pageSize),
            User.countDocuments(baseFilter)
        ]);

        // Format providers for response
        const formattedProviders = providers.map(provider => formatProviderCard(provider));

        // Calculate pagination info
        const totalPages = Math.ceil(totalCount / pageSize);
        const hasNextPage = pageNum < totalPages;
        const hasPrevPage = pageNum > 1;

        res.status(200).json({
            success: true,
            data: {
                providers: formattedProviders,
                pagination: {
                    currentPage: pageNum,
                    totalPages,
                    totalCount,
                    pageSize,
                    hasNextPage,
                    hasPrevPage
                },
                filters: {
                    provider_type,
                    locations,
                    date,
                    search_query,
                    min_rating,
                    max_rating,
                    price_range,
                    sort_by,
                    sort_order
                }
            }
        });

    } catch (error) {
        console.error('Search providers error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching providers',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Search failed'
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

        const provider = await User.findOne({
            _id: providerId,
            primary_role: { $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] },
            is_active: true,
            verification_status: 'verified'
        }).select('-password_hash -reset_password_token -email_verification_token');

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const formattedProvider = await formatProviderDetails(provider);

        // If food provider, add menu items
        if (provider.primary_role === 'food_provider') {
            // Try both FoodMenu and FoodItem models
            const [menuItems, foodItems] = await Promise.all([
                FoodMenu.find({ provider_id: providerId, is_available: true })
                    .select('name description price category image_url ingredients dietary_info')
                    .lean(),
                FoodItem.find({ provider_id: providerId, is_available: true })
                    .select('name description price category image_url ingredients dietary_info preparation_time')
                    .lean()
            ]);

            // Combine and format menu items
            const allItems = [...menuItems, ...foodItems].map(item => ({
                ...item,
                price: item.price?.toString ? parseFloat(item.price.toString()) : item.price,
                image_url: item.image_url ? getFileUrl(item.image_url) : ''
            }));

            formattedProvider.menu_items = allItems;
            formattedProvider.total_menu_items = allItems.length;
        }

        res.status(200).json({
            success: true,
            data: formattedProvider
        });

    } catch (error) {
        console.error('Get provider details error:', error);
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