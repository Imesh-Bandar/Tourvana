/**
 * Search controller for providers
 * Handles searching and filtering of food providers, tour guides, event managers, and hotel managers
 */

import User from '../../models/Auth/User.Model.js';
import { getFileUrl } from '../../middleware/upload.js';

/**
 * Search all providers with filters
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchProviders = async (req, res) => {
    try {
        const {
            provider_type, // 'all', 'food_provider', 'tour_guide', 'event_manager', 'hotel_manager'
            location,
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

        // Add provider type filter
        if (provider_type && provider_type !== 'all') {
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

        // Add location filter (basic text search for now)
        if (location) {
            baseFilter.$or = baseFilter.$or || [];
            baseFilter.$or.push(
                { 'roles.food_provider.delivery_areas': { $regex: location, $options: 'i' } },
                { 'roles.hotel_manager.facilities': { $regex: location, $options: 'i' } }
            );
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
                    location,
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
 * Get provider details by ID with their items/services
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

        // Get provider items/services based on their role
        let providerItems = [];
        const role = provider.primary_role;

        try {
            switch (role) {
                case 'food_provider':
                    const FoodMenu = (await import('../../models/Food/FoodMenu.Model.js')).default;
                    const foodItems = await FoodMenu.find({ 
                        provider_id: providerId,
                        is_available: true 
                    }).sort({ createdAt: -1 });
                    
                    providerItems = foodItems.map(item => ({
                        id: item._id,
                        name: item.name,
                        description: item.description,
                        price: parseFloat(item.price.toString()),
                        category: item.category,
                        image_url: item.image_url ? getFileUrl(item.image_url) : '',
                        ingredients: item.ingredients || [],
                        dietary_info: item.dietary_info || [],
                        type: 'food_item'
                    }));
                    break;

                case 'event_manager':
                    const Event = (await import('../../models/Events/Event.Model.js')).default;
                    const events = await Event.find({ 
                        manager_id: providerId,
                        is_active: true,
                        event_date: { $gte: new Date() } // Only future events
                    }).sort({ event_date: 1 });
                    
                    providerItems = events.map(event => ({
                        id: event._id,
                        title: event.title,
                        description: event.description,
                        price: event.price,
                        event_date: event.event_date,
                        start_time: event.start_time,
                        end_time: event.end_time,
                        capacity: event.capacity,
                        registered_count: event.registered_count,
                        category: event.category,
                        image_url: event.image_url ? getFileUrl(event.image_url) : '',
                        is_featured: event.is_featured,
                        type: 'event'
                    }));
                    break;

                case 'hotel_manager':
                    const Room = (await import('../../models/Hotel_Manager/hotel_rooms.model.js')).default;
                    const rooms = await Room.find({ 
                        manager_id: providerId,
                        is_available: true 
                    }).sort({ price_per_night: 1 });
                    
                    providerItems = rooms.map(room => ({
                        id: room._id,
                        room_type: room.room_type,
                        description: room.description,
                        price_per_night: room.price_per_night,
                        capacity: room.capacity,
                        location: room.location,
                        amenities: room.amenities || [],
                        images: room.images ? room.images.map(img => getFileUrl(img)) : [],
                        type: 'hotel_room'
                    }));
                    break;

                case 'tour_guide':
                    // For tour guides, we can show their specializations and experience
                    // Since there's no specific tour packages model, we'll use their profile info
                    const roleData = provider.roles?.tour_guide || {};
                    providerItems = [{
                        id: 'profile',
                        experience_level: roleData.experience_level || 'beginner',
                        bio: roleData.bio || '',
                        languages_spoken: roleData.languages_spoken || [],
                        specializations: roleData.specializations || [],
                        hourly_rate: roleData.hourly_rate || 0,
                        type: 'tour_guide_profile'
                    }];
                    break;

                default:
                    providerItems = [];
            }
        } catch (itemsError) {
            console.warn(`Error fetching items for ${role}:`, itemsError.message);
            providerItems = [];
        }

        const formattedProvider = formatProviderDetails(provider);
        formattedProvider.items = providerItems;
        formattedProvider.items_count = providerItems.length;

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
function formatProviderDetails(provider) {
    const card = formatProviderCard(provider);
    const role = provider.primary_role;
    const roleData = provider.roles?.[role] || {};

    return {
        ...card,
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

export default {
    searchProviders,
    getProviderDetails,
    getProvidersByCategory,
    getSearchSuggestions
};