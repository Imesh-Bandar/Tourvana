/**
 * Services Controller
 * Handles fetching all services (food items, events, hotel rooms, tour packages)
 * with provider details for display on home page
 */

import User from '../../models/Auth/User.Model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import FoodPackage from '../../models/Food/FoodPackages.Model.js';
import Event from '../../models/Events/Event.Model.js';
import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import TripPackage from '../../models/TourGuide/TripPackage.model.js';
import { getFileUrl } from '../../middleware/upload.js';

/**
 * Get all services across all provider types
 * Returns food items, events, hotel rooms, and tour packages
 */
export const getAllServices = async (req, res) => {
    try {
        const {
            service_type, // 'food', 'event', 'hotel', 'tour', 'all'
            search_query,
            location,
            page = 1,
            limit = 20,
            sort_by = 'created_at',
            sort_order = 'desc'
        } = req.query;

        const pageNum = parseInt(page) || 1;
        const pageSize = Math.min(parseInt(limit) || 20, 50);
        const skip = (pageNum - 1) * pageSize;

        let allServices = [];

        // Fetch Food Items
        if (!service_type || service_type === 'all' || service_type === 'food') {
            try {
                const foodItems = await FoodItem.find({ is_active: true })
                    .populate('provider_id', 'name email roles profile_picture')
                    .limit(50);

                const foodServices = foodItems.map(item => {
                    const provider = item.provider_id;
                    return {
                        id: item._id.toString(),
                        service_id: item._id.toString(),
                        service_type: 'food',
                        name: item.name,
                        description: item.description,
                        price: item.price,
                        image: item.image_url || null,
                        category: item.category,
                        dietary_info: item.dietary_info,
                        availability: item.is_available,
                        provider: {
                            id: provider?._id.toString(),
                            name: provider?.name,
                            business_name: provider?.roles?.food_provider?.business_name,
                            profile_picture: provider?.profile_picture ? getFileUrl(provider.profile_picture) : null,
                            cuisine_type: provider?.roles?.food_provider?.cuisine_type,
                            rating: provider?.roles?.food_provider?.average_rating || 4.5,
                            delivery_areas: provider?.roles?.food_provider?.delivery_areas || []
                        },
                        created_at: item.createdAt
                    };
                });
                allServices.push(...foodServices);
            } catch (error) {
                console.error('Error fetching food items:', error);
            }
        }

        // Fetch Events (mock data for now - you'll need to implement Event model)
        if (!service_type || service_type === 'all' || service_type === 'event') {
            try {
                const eventManagers = await User.find({
                    primary_role: 'event_manager',
                    is_active: true,
                    verification_status: 'verified'
                }).limit(10);

                const eventServices = eventManagers.map((manager, index) => ({
                    id: `event_${manager._id}_${index}`,
                    service_id: `event_${manager._id}_${index}`,
                    service_type: 'event',
                    name: `${manager.roles?.event_manager?.organization_name || 'Event'} - Special Event`,
                    description: manager.roles?.event_manager?.description || 'Exciting event experience',
                    price: 50 + (index * 10),
                    image: null,
                    event_date: new Date(Date.now() + (index + 1) * 7 * 24 * 60 * 60 * 1000),
                    location: manager.roles?.event_manager?.location || 'Venue TBA',
                    capacity: 100,
                    provider: {
                        id: manager._id.toString(),
                        name: manager.name,
                        organization_name: manager.roles?.event_manager?.organization_name,
                        profile_picture: manager.profile_picture ? getFileUrl(manager.profile_picture) : null,
                        rating: 4.5,
                        total_events: manager.roles?.event_manager?.total_events || 0
                    },
                    created_at: manager.createdAt
                }));
                allServices.push(...eventServices);
            } catch (error) {
                console.error('Error fetching events:', error);
            }
        }

        // Fetch Hotel Rooms (mock data - you'll need to implement Room model)
        if (!service_type || service_type === 'all' || service_type === 'hotel') {
            try {
                const hotelManagers = await User.find({
                    primary_role: 'hotel_manager',
                    is_active: true,
                    verification_status: 'verified'
                }).limit(10);

                const hotelServices = hotelManagers.flatMap((manager, index) => [
                    {
                        id: `room_${manager._id}_deluxe`,
                        service_id: `room_${manager._id}_deluxe`,
                        service_type: 'hotel',
                        name: `${manager.roles?.hotel_manager?.hotel_name || 'Hotel'} - Deluxe Room`,
                        description: 'Spacious deluxe room with modern amenities',
                        price: 150 + (index * 20),
                        image: null,
                        room_type: 'deluxe',
                        max_occupancy: 2,
                        amenities: ['WiFi', 'TV', 'AC', 'Room Service'],
                        provider: {
                            id: manager._id.toString(),
                            name: manager.name,
                            hotel_name: manager.roles?.hotel_manager?.hotel_name,
                            profile_picture: manager.profile_picture ? getFileUrl(manager.profile_picture) : null,
                            location: manager.roles?.hotel_manager?.location,
                            rating: 4.5,
                            total_rooms: manager.roles?.hotel_manager?.total_rooms || 20
                        },
                        created_at: manager.createdAt
                    }
                ]);
                allServices.push(...hotelServices);
            } catch (error) {
                console.error('Error fetching hotel rooms:', error);
            }
        }

        // Fetch Tour Packages (mock data - you'll need to implement TourPackage model)
        if (!service_type || service_type === 'all' || service_type === 'tour') {
            try {
                const tourGuides = await User.find({
                    primary_role: 'tour_guide',
                    is_active: true,
                    verification_status: 'verified'
                }).limit(10);

                const tourServices = tourGuides.map((guide, index) => ({
                    id: `tour_${guide._id}_${index}`,
                    service_id: `tour_${guide._id}_${index}`,
                    service_type: 'tour',
                    name: `${guide.roles?.tour_guide?.specializations?.[0] || 'City'} Tour Package`,
                    description: guide.roles?.tour_guide?.bio || 'Amazing guided tour experience',
                    price: guide.roles?.tour_guide?.hourly_rate || 100,
                    image: null,
                    duration: '4 hours',
                    languages: guide.roles?.tour_guide?.languages || ['English'],
                    max_group_size: guide.roles?.tour_guide?.max_group_size || 10,
                    provider: {
                        id: guide._id.toString(),
                        name: guide.name,
                        profile_picture: guide.profile_picture ? getFileUrl(guide.profile_picture) : null,
                        specializations: guide.roles?.tour_guide?.specializations || [],
                        rating: guide.roles?.tour_guide?.average_rating || 4.5,
                        experience_years: guide.roles?.tour_guide?.experience_years || 5,
                        languages: guide.roles?.tour_guide?.languages || ['English']
                    },
                    created_at: guide.createdAt
                }));
                allServices.push(...tourServices);
            } catch (error) {
                console.error('Error fetching tour packages:', error);
            }
        }

        // Apply search filter
        if (search_query) {
            const query = search_query.toLowerCase();
            allServices = allServices.filter(service =>
                service.name.toLowerCase().includes(query) ||
                service.description?.toLowerCase().includes(query) ||
                service.provider?.name?.toLowerCase().includes(query)
            );
        }

        // Apply location filter
        if (location) {
            const locationQuery = location.toLowerCase();
            allServices = allServices.filter(service =>
                service.location?.toLowerCase().includes(locationQuery) ||
                service.provider?.location?.toLowerCase().includes(locationQuery) ||
                service.provider?.delivery_areas?.some(area =>
                    area.toLowerCase().includes(locationQuery)
                )
            );
        }

        // Sort services
        allServices.sort((a, b) => {
            if (sort_by === 'price') {
                return sort_order === 'asc' ? a.price - b.price : b.price - a.price;
            } else if (sort_by === 'name') {
                return sort_order === 'asc'
                    ? a.name.localeCompare(b.name)
                    : b.name.localeCompare(a.name);
            } else {
                // Default: sort by created_at
                return sort_order === 'asc'
                    ? new Date(a.created_at) - new Date(b.created_at)
                    : new Date(b.created_at) - new Date(a.created_at);
            }
        });

        // Apply pagination
        const totalCount = allServices.length;
        const paginatedServices = allServices.slice(skip, skip + pageSize);

        return res.status(200).json({
            success: true,
            message: 'Services fetched successfully',
            data: {
                services: paginatedServices,
                pagination: {
                    currentPage: pageNum,
                    pageSize: pageSize,
                    totalCount: totalCount,
                    totalPages: Math.ceil(totalCount / pageSize)
                }
            }
        });
    } catch (error) {
        console.error('Get all services error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching services',
            error: error.message
        });
    }
};

/**
 * Get provider services and offers
 */
export const getProviderServices = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { limit = 10 } = req.query;

        const provider = await User.findOne({
            _id: providerId,
            primary_role: { $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] },
            is_active: true
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        let services = [];

        if (provider.primary_role === 'food_provider') {
            // Fetch both menu items and packages
            const [foodItems, foodPackages] = await Promise.all([
                FoodItem.find({
                    provider_id: providerId,
                    is_available: true
                }).limit(parseInt(limit)),
                FoodPackage.find({
                    provider_id: providerId,
                    is_available: true
                }).limit(parseInt(limit))
            ]);

            // Map menu items
            const menuServices = foodItems.map(item => ({
                id: item._id.toString(),
                service_type: 'food_menu',
                item_type: 'menu_item',
                name: item.name,
                description: item.description,
                price: item.price,
                image: item.image_url,
                category: item.category,
                availability: item.is_available !== false
            }));

            // Map food packages
            const packageServices = foodPackages.map(pkg => ({
                id: pkg._id.toString(),
                service_type: 'food_package',
                item_type: 'package',
                name: pkg.package_name || pkg.name,
                description: pkg.description,
                price: pkg.discounted_price || pkg.total_price || pkg.price,
                image: pkg.image_url || pkg.images?.[0],
                category: pkg.category || 'Package',
                serves: pkg.serves || pkg.serving_size,
                items_count: pkg.food_items?.length || 0,
                availability: pkg.is_available !== false
            }));

            services = [...menuServices, ...packageServices];
        } else if (provider.primary_role === 'event_manager') {
            // Fetch events
            const events = await Event.find({
                event_manager_id: providerId,
                is_active: true
            }).limit(parseInt(limit));

            services = events.map(event => ({
                id: event._id.toString(),
                service_type: 'event',
                name: event.title,
                description: event.description,
                price: event.ticket_price,
                image: event.image_url,
                category: event.category,
                event_date: event.event_date,
                location: event.location,
                availability: event.is_active !== false
            }));
        } else if (provider.primary_role === 'hotel_manager') {
            // Fetch hotel rooms
            const rooms = await Room.find({
                hotel_manager_id: providerId,
                is_available: true
            }).limit(parseInt(limit));

            services = rooms.map(room => ({
                id: room._id.toString(),
                service_type: 'hotel_room',
                name: room.room_type,
                description: room.description,
                price: room.price_per_night,
                image: room.images?.[0],
                category: room.room_category,
                capacity: room.capacity,
                amenities: room.amenities,
                availability: room.is_available !== false
            }));
        } else if (provider.primary_role === 'tour_guide') {
            // Fetch tour packages
            const tours = await TripPackage.find({
                tour_guide_id: providerId,
                is_available: true
            }).limit(parseInt(limit));

            services = tours.map(tour => ({
                id: tour._id.toString(),
                service_type: 'tour_package',
                name: tour.package_name,
                description: tour.description,
                price: tour.price,
                image: tour.images?.[0],
                category: tour.category,
                duration: tour.duration,
                destination: tour.destination,
                availability: tour.is_available !== false
            }));
        }

        res.status(200).json({
            success: true,
            data: {
                services: services.slice(0, parseInt(limit)),
                total_services: services.length,
                provider: {
                    id: provider._id,
                    name: provider.name,
                    role: provider.primary_role,
                    business_name: provider.business_name || provider.organization_name || provider.hotel_name
                }
            }
        });
    } catch (error) {
        console.error('Error fetching provider services:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch provider services',
            error: error.message
        });
    }
};

/**
 * Get provider profile with all their services
 */
export const getProviderProfile = async (req, res) => {
    try {
        const { providerId } = req.params;

        // Fetch provider details
        const provider = await User.findById(providerId)
            .select('-password_hash -reset_password_token -email_verification_token');

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        // Format provider info
        const providerInfo = {
            id: provider._id.toString(),
            name: provider.name,
            email: provider.email,
            phone: provider.phone_number,
            profile_picture: provider.profile_picture ? getFileUrl(provider.profile_picture) : null,
            role: provider.primary_role,
            is_verified: provider.verification_status === 'verified',
            member_since: provider.createdAt
        };

        // Add role-specific details
        if (provider.primary_role === 'food_provider') {
            providerInfo.business_name = provider.roles?.food_provider?.business_name;
            providerInfo.description = provider.roles?.food_provider?.description;
            providerInfo.cuisine_type = provider.roles?.food_provider?.cuisine_type;
            providerInfo.delivery_areas = provider.roles?.food_provider?.delivery_areas;
            providerInfo.rating = provider.roles?.food_provider?.average_rating || 4.5;
        } else if (provider.primary_role === 'event_manager') {
            providerInfo.organization_name = provider.roles?.event_manager?.organization_name;
            providerInfo.description = provider.roles?.event_manager?.description;
            providerInfo.location = provider.roles?.event_manager?.location;
            providerInfo.total_events = provider.roles?.event_manager?.total_events || 0;
        } else if (provider.primary_role === 'hotel_manager') {
            providerInfo.hotel_name = provider.roles?.hotel_manager?.hotel_name;
            providerInfo.location = provider.roles?.hotel_manager?.location;
            providerInfo.total_rooms = provider.roles?.hotel_manager?.total_rooms;
            providerInfo.facilities = provider.roles?.hotel_manager?.facilities;
        } else if (provider.primary_role === 'tour_guide') {
            providerInfo.bio = provider.roles?.tour_guide?.bio;
            providerInfo.specializations = provider.roles?.tour_guide?.specializations;
            providerInfo.languages = provider.roles?.tour_guide?.languages;
            providerInfo.hourly_rate = provider.roles?.tour_guide?.hourly_rate;
            providerInfo.experience_years = provider.roles?.tour_guide?.experience_years;
            providerInfo.rating = provider.roles?.tour_guide?.average_rating || 4.5;
        }

        // Fetch provider's services
        let services = [];

        if (provider.primary_role === 'food_provider') {
            // Fetch both menu items and packages
            const [foodItems, foodPackages] = await Promise.all([
                FoodItem.find({
                    provider_id: providerId,
                    is_active: true
                }).limit(50),
                FoodPackage.find({
                    provider_id: providerId,
                    is_available: true
                }).limit(50)
            ]);

            // Map menu items
            const menuServices = foodItems.map(item => ({
                id: item._id.toString(),
                service_type: 'food_menu',
                item_type: 'menu_item',
                name: item.name,
                description: item.description,
                price: item.price,
                image: item.image_url,
                category: item.category,
                availability: item.is_available !== false
            }));

            // Map food packages
            const packageServices = foodPackages.map(pkg => ({
                id: pkg._id.toString(),
                service_type: 'food_package',
                item_type: 'package',
                name: pkg.package_name || pkg.name,
                description: pkg.description,
                price: pkg.discounted_price || pkg.total_price || pkg.price,
                image: pkg.image_url || pkg.images?.[0],
                category: pkg.category || 'Package',
                serves: pkg.serves || pkg.serving_size,
                items_count: pkg.food_items?.length || 0,
                availability: pkg.is_available !== false
            }));

            // Combine both types
            services = [...menuServices, ...packageServices];
        } else if (provider.primary_role === 'event_manager') {
            // Fetch real events from database
            const events = await Event.find({
                manager_id: providerId,
                is_active: true
            }).limit(20);

            services = events.map(event => ({
                id: event._id.toString(),
                service_type: 'event',
                name: event.title,
                description: event.description,
                price: event.price ?? event.ticket_price ?? 0,
                image: event.image_url ?? event.cover_image,
                event_date: event.event_date ?? event.date_time,
                location: event.location,
                category: event.category,
                availability: event.is_active !== false
            }));
        } else if (provider.primary_role === 'hotel_manager') {
            // Fetch real rooms from database
            const rooms = await Room.find({
                manager_id: providerId,
                is_available: true
            }).limit(20);

            services = rooms.map(room => ({
                id: room._id.toString(),
                service_type: 'hotel',
                name: room.room_type,
                description: room.description,
                price: room.price_per_night,
                image: room.images?.[0],
                room_type: room.room_type,
                max_occupancy: room.capacity,
                amenities: room.amenities,
                availability: room.is_available !== false
            }));
        } else if (provider.primary_role === 'tour_guide') {
            // Fetch real tour packages from database
            const packages = await TripPackage.find({
                guide_id: providerId,
                is_active: true
            }).limit(20);

            services = packages.map(pkg => ({
                id: pkg._id.toString(),
                service_type: 'tour',
                name: pkg.package_name,
                description: pkg.description,
                price: pkg.price_per_person,
                image: pkg.images?.[0],
                duration: pkg.duration,
                max_group_size: pkg.max_group_size,
                destinations: pkg.destinations,
                availability: pkg.is_active !== false
            }));
        }

        return res.status(200).json({
            success: true,
            message: 'Provider profile fetched successfully',
            data: {
                provider: providerInfo,
                services: services,
                total_services: services.length
            }
        });
    } catch (error) {
        console.error('Get provider profile error:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching provider profile',
            error: error.message
        });
    }
};
