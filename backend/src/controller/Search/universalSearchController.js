import User from '../../models/Auth/User.Model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import Event from '../../models/Events/Event.Model.js';
import { getDistance } from 'geolib';

/**
 * Universal search across all providers and services
 */
export const universalSearch = async (req, res) => {
  try {
    const { 
      query,
      latitude,
      longitude,
      radius = 50, // in kilometers
      category = 'all', // all, food, events, hotels, tour_guides
      page = 1,
      limit = 20
    } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchResults = {
      food_providers: [],
      food_items: [],
      events: [],
      hotels: [],
      tour_guides: [],
      total_results: 0
    };

    const userLocation = latitude && longitude ? {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    } : null;

    // Search food providers
    if (category === 'all' || category === 'food') {
      const foodProviderResults = await searchFoodProviders(query, userLocation, radius);
      searchResults.food_providers = foodProviderResults.providers;
      searchResults.food_items = foodProviderResults.food_items;
    }

    // Search events
    if (category === 'all' || category === 'events') {
      const eventResults = await searchEvents(query, userLocation, radius);
      searchResults.events = eventResults;
    }

    // Search hotels
    if (category === 'all' || category === 'hotels') {
      const hotelResults = await searchHotels(query, userLocation, radius);
      searchResults.hotels = hotelResults;
    }

    // Search tour guides
    if (category === 'all' || category === 'tour_guides') {
      const tourGuideResults = await searchTourGuides(query, userLocation, radius);
      searchResults.tour_guides = tourGuideResults;
    }

    // Calculate total results
    searchResults.total_results = 
      searchResults.food_providers.length +
      searchResults.food_items.length +
      searchResults.events.length +
      searchResults.hotels.length +
      searchResults.tour_guides.length;

    // Apply pagination to combined results
    const allResults = [
      ...searchResults.food_providers.map(item => ({ ...item, type: 'food_provider' })),
      ...searchResults.food_items.map(item => ({ ...item, type: 'food_item' })),
      ...searchResults.events.map(item => ({ ...item, type: 'event' })),
      ...searchResults.hotels.map(item => ({ ...item, type: 'hotel' })),
      ...searchResults.tour_guides.map(item => ({ ...item, type: 'tour_guide' }))
    ];

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedResults = allResults.slice(startIndex, endIndex);

    res.status(200).json({
      success: true,
      data: {
        results: paginatedResults,
        categories: searchResults,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(allResults.length / limit),
          total: allResults.length
        },
        search_params: {
          query,
          category,
          user_location: userLocation,
          radius: parseInt(radius)
        }
      }
    });

  } catch (error) {
    console.error('Universal search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to perform universal search',
      error: error.message
    });
  }
};

/**
 * Search food providers and items
 */
async function searchFoodProviders(query, userLocation, radius) {
  const searchRegex = new RegExp(query, 'i');
  
  // Search food providers
  const providerFilter = {
    primary_role: 'food_provider',
    'roles.food_provider.approval_status': 'approved',
    $or: [
      { name: searchRegex },
      { 'roles.food_provider.business_name': searchRegex },
      { 'roles.food_provider.description': searchRegex },
      { 'roles.food_provider.cuisine_type': { $in: [searchRegex] } }
    ]
  };

  if (userLocation) {
    providerFilter['roles.food_provider.location.coordinates.latitude'] = { $exists: true };
    providerFilter['roles.food_provider.location.coordinates.longitude'] = { $exists: true };
  }

  const providers = await User.find(providerFilter)
    .select('name roles.food_provider location')
    .lean();

  // Filter by distance if location provided
  let filteredProviders = providers;
  if (userLocation) {
    filteredProviders = providers.filter(provider => {
      const providerLocation = provider.roles.food_provider.location.coordinates;
      
      if (!providerLocation.latitude || !providerLocation.longitude) {
        return false;
      }

      const distance = getDistance(
        userLocation,
        providerLocation
      ) / 1000;

      return distance <= radius;
    });

    // Add distance to each provider
    filteredProviders = filteredProviders.map(provider => {
      const providerLocation = provider.roles.food_provider.location.coordinates;
      const distance = getDistance(
        userLocation,
        providerLocation
      ) / 1000;

      return {
        ...provider,
        distance: Math.round(distance * 100) / 100
      };
    });
  }

  // Search food items
  const foodItems = await FoodMenu.find({
    $or: [
      { name: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
      { ingredients: { $in: [searchRegex] } }
    ],
    is_available: true
  })
  .populate('provider_id', 'name roles.food_provider.business_name location')
  .limit(10)
  .lean();

  // Filter food items by distance if location provided
  let filteredFoodItems = foodItems;
  if (userLocation) {
    filteredFoodItems = foodItems.filter(item => {
      const providerLocation = item.provider_id.roles.food_provider.location.coordinates;
      
      if (!providerLocation.latitude || !providerLocation.longitude) {
        return false;
      }

      const distance = getDistance(
        userLocation,
        providerLocation
      ) / 1000;

      return distance <= radius;
    });

    // Add distance to each food item
    filteredFoodItems = filteredFoodItems.map(item => {
      const providerLocation = item.provider_id.roles.food_provider.location.coordinates;
      const distance = getDistance(
        userLocation,
        providerLocation
      ) / 1000;

      return {
        ...item,
        distance: Math.round(distance * 100) / 100
      };
    });
  }

  return {
    providers: filteredProviders,
    food_items: filteredFoodItems
  };
}

/**
 * Search events
 */
async function searchEvents(query, userLocation, radius) {
  const searchRegex = new RegExp(query, 'i');
  
  const eventFilter = {
    $or: [
      { title: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
      { location: searchRegex }
    ],
    status: 'active'
  };

  const events = await Event.find(eventFilter)
    .populate('organizer_id', 'name roles.event_manager.organization_name')
    .limit(10)
    .lean();

  // Filter by distance if location provided
  let filteredEvents = events;
  if (userLocation) {
    filteredEvents = events.filter(event => {
      if (!event.coordinates || !event.coordinates.latitude || !event.coordinates.longitude) {
        return false;
      }

      const distance = getDistance(
        userLocation,
        event.coordinates
      ) / 1000;

      return distance <= radius;
    });

    // Add distance to each event
    filteredEvents = filteredEvents.map(event => {
      const distance = getDistance(
        userLocation,
        event.coordinates
      ) / 1000;

      return {
        ...event,
        distance: Math.round(distance * 100) / 100
      };
    });
  }

  return filteredEvents;
}

/**
 * Search hotels
 */
async function searchHotels(query, userLocation, radius) {
  const searchRegex = new RegExp(query, 'i');
  
  const hotelFilter = {
    primary_role: 'hotel_manager',
    'roles.hotel_manager.approval_status': 'approved',
    $or: [
      { name: searchRegex },
      { 'roles.hotel_manager.hotel_name': searchRegex },
      { 'roles.hotel_manager.description': searchRegex },
      { 'roles.hotel_manager.facilities': { $in: [searchRegex] } }
    ]
  };

  if (userLocation) {
    hotelFilter['roles.hotel_manager.location.coordinates.latitude'] = { $exists: true };
    hotelFilter['roles.hotel_manager.location.coordinates.longitude'] = { $exists: true };
  }

  const hotels = await User.find(hotelFilter)
    .select('name roles.hotel_manager location')
    .limit(10)
    .lean();

  // Filter by distance if location provided
  let filteredHotels = hotels;
  if (userLocation) {
    filteredHotels = hotels.filter(hotel => {
      const hotelLocation = hotel.roles.hotel_manager.location.coordinates;
      
      if (!hotelLocation.latitude || !hotelLocation.longitude) {
        return false;
      }

      const distance = getDistance(
        userLocation,
        hotelLocation
      ) / 1000;

      return distance <= radius;
    });

    // Add distance to each hotel
    filteredHotels = filteredHotels.map(hotel => {
      const hotelLocation = hotel.roles.hotel_manager.location.coordinates;
      const distance = getDistance(
        userLocation,
        hotelLocation
      ) / 1000;

      return {
        ...hotel,
        distance: Math.round(distance * 100) / 100
      };
    });
  }

  return filteredHotels;
}

/**
 * Search tour guides
 */
async function searchTourGuides(query, userLocation, radius) {
  const searchRegex = new RegExp(query, 'i');
  
  const tourGuideFilter = {
    primary_role: 'tour_guide',
    'roles.tour_guide.approval_status': 'approved',
    $or: [
      { name: searchRegex },
      { 'roles.tour_guide.bio': searchRegex },
      { 'roles.tour_guide.specializations': { $in: [searchRegex] } },
      { 'roles.tour_guide.languages_spoken': { $in: [searchRegex] } }
    ]
  };

  if (userLocation) {
    tourGuideFilter['roles.tour_guide.location.coordinates.latitude'] = { $exists: true };
    tourGuideFilter['roles.tour_guide.location.coordinates.longitude'] = { $exists: true };
  }

  const tourGuides = await User.find(tourGuideFilter)
    .select('name roles.tour_guide location')
    .limit(10)
    .lean();

  // Filter by distance if location provided
  let filteredTourGuides = tourGuides;
  if (userLocation) {
    filteredTourGuides = tourGuides.filter(guide => {
      const guideLocation = guide.roles.tour_guide.location.coordinates;
      
      if (!guideLocation.latitude || !guideLocation.longitude) {
        return false;
      }

      const distance = getDistance(
        userLocation,
        guideLocation
      ) / 1000;

      return distance <= radius;
    });

    // Add distance to each tour guide
    filteredTourGuides = filteredTourGuides.map(guide => {
      const guideLocation = guide.roles.tour_guide.location.coordinates;
      const distance = getDistance(
        userLocation,
        guideLocation
      ) / 1000;

      return {
        ...guide,
        distance: Math.round(distance * 100) / 100
      };
    });
  }

  return filteredTourGuides;
}

/**
 * Get search suggestions
 */
export const getSearchSuggestions = async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Query must be at least 2 characters long'
      });
    }

    const searchRegex = new RegExp(query, 'i');
    const suggestions = [];

    // Get food provider suggestions
    const foodProviders = await User.find({
      primary_role: 'food_provider',
      'roles.food_provider.approval_status': 'approved',
      $or: [
        { 'roles.food_provider.business_name': searchRegex },
        { 'roles.food_provider.cuisine_type': { $in: [searchRegex] } }
      ]
    })
    .select('roles.food_provider.business_name roles.food_provider.cuisine_type')
    .limit(5)
    .lean();

    foodProviders.forEach(provider => {
      suggestions.push({
        type: 'food_provider',
        text: provider.roles.food_provider.business_name,
        category: 'Food Provider'
      });
    });

    // Get food item suggestions
    const foodItems = await FoodMenu.find({
      $or: [
        { name: searchRegex },
        { category: searchRegex }
      ],
      is_available: true
    })
    .select('name category')
    .limit(5)
    .lean();

    foodItems.forEach(item => {
      suggestions.push({
        type: 'food_item',
        text: item.name,
        category: item.category
      });
    });

    // Get event suggestions
    const events = await Event.find({
      $or: [
        { title: searchRegex },
        { category: searchRegex }
      ],
      status: 'active'
    })
    .select('title category')
    .limit(5)
    .lean();

    events.forEach(event => {
      suggestions.push({
        type: 'event',
        text: event.title,
        category: event.category
      });
    });

    // Limit total suggestions
    const limitedSuggestions = suggestions.slice(0, parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        suggestions: limitedSuggestions
      }
    });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get search suggestions',
      error: error.message
    });
  }
};