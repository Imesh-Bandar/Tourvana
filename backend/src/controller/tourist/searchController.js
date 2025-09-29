import User from '../../models/Auth/User.Model.js';
import Event from '../../models/Events/Event.Model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import HotelRoom from '../../models/Hotel_Manager/hotel_rooms.model.js';

/**
 * Search and filter service providers by location and date
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const searchProviders = async (req, res) => {
  try {
    const { 
      type, 
      location, 
      date, 
      startDate,
      endDate,
      priceRange,
      rating,
      cuisine,
      eventCategory,
      hotelFacilities,
      page = 1,
      limit = 10 
    } = req.query;

    // Validate provider type
    const validTypes = ['food_provider', 'event_manager', 'hotel_manager', 'tour_guide', 'all'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid provider type. Must be one of: ${validTypes.join(', ')}`
      });
    }

    let results = {};

    // Search based on type
    if (type === 'all') {
      results = await searchAllProviders(req.query);
    } else {
      switch (type) {
        case 'food_provider':
          results = await searchFoodProviders(req.query);
          break;
        case 'event_manager':
          results = await searchEventManagers(req.query);
          break;
        case 'hotel_manager':
          results = await searchHotelManagers(req.query);
          break;
        case 'tour_guide':
          results = await searchTourGuides(req.query);
          break;
      }
    }

    return res.status(200).json({
      success: true,
      type,
      filters: {
        location,
        date: date || { startDate, endDate },
        priceRange,
        rating,
        cuisine,
        eventCategory,
        hotelFacilities
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit)
      },
      ...results
    });

  } catch (error) {
    console.error('Search error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error searching providers',
      error: error.message
    });
  }
};

/**
 * Search food providers with location and date filters
 */
async function searchFoodProviders(filters) {
  const { location, date, cuisine, priceRange, page = 1, limit = 10 } = filters;
  
  // Build query for verified food providers
  let providerQuery = {
    primary_role: 'food_provider',
    verification_status: 'verified',
    is_active: true
  };

  // Location filter - check delivery areas
  if (location) {
    providerQuery['roles.food_provider.delivery_areas'] = {
      $regex: new RegExp(location, 'i')
    };
  }

  // Cuisine filter
  if (cuisine) {
    providerQuery['roles.food_provider.cuisine_type'] = {
      $in: Array.isArray(cuisine) ? cuisine : [cuisine]
    };
  }

  const foodProviders = await User.find(providerQuery)
    .select('name email profile_picture roles.food_provider contact_number')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  // Get their menu items with price filtering
  const providerIds = foodProviders.map(p => p._id);
  let menuQuery = { provider_id: { $in: providerIds }, is_available: true };
  
  if (priceRange) {
    const [minPrice, maxPrice] = priceRange.split('-').map(Number);
    if (minPrice) menuQuery.price = { $gte: minPrice };
    if (maxPrice) menuQuery.price = { ...menuQuery.price, $lte: maxPrice };
  }

  const menuItems = await FoodMenu.find(menuQuery);

  // Combine providers with their menu items
  const providersWithMenu = foodProviders.map(provider => {
    const providerMenus = menuItems.filter(item => 
      item.provider_id.toString() === provider._id.toString()
    );
    
    return {
      ...provider.toObject(),
      menuItems: providerMenus,
      averagePrice: providerMenus.length > 0 
        ? (providerMenus.reduce((sum, item) => sum + item.price, 0) / providerMenus.length).toFixed(2)
        : 0
    };
  });

  const total = await User.countDocuments(providerQuery);

  return {
    data: providersWithMenu,
    count: providersWithMenu.length,
    total,
    hasMore: (page * limit) < total
  };
}

/**
 * Search event managers and their events
 */
async function searchEventManagers(filters) {
  const { location, date, startDate, endDate, eventCategory, priceRange, page = 1, limit = 10 } = filters;
  
  // Build date range for event search
  let dateFilter = {};
  if (date) {
    const searchDate = new Date(date);
    dateFilter = {
      start_date: { $lte: searchDate },
      end_date: { $gte: searchDate }
    };
  } else if (startDate && endDate) {
    dateFilter = {
      start_date: { $lte: new Date(endDate) },
      end_date: { $gte: new Date(startDate) }
    };
  }

  // Build event query
  let eventQuery = {
    status: 'active',
    ...dateFilter
  };

  if (location) {
    eventQuery.location = { $regex: new RegExp(location, 'i') };
  }

  if (eventCategory) {
    eventQuery.category = Array.isArray(eventCategory) ? { $in: eventCategory } : eventCategory;
  }

  if (priceRange) {
    const [minPrice, maxPrice] = priceRange.split('-').map(Number);
    if (minPrice) eventQuery.price = { $gte: minPrice };
    if (maxPrice) eventQuery.price = { ...eventQuery.price, $lte: maxPrice };
  }

  // Get events first
  const events = await Event.find(eventQuery)
    .populate('created_by', 'name email profile_picture roles.event_manager')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  // Group events by event manager
  const eventManagersMap = new Map();
  
  events.forEach(event => {
    const managerId = event.created_by._id.toString();
    if (!eventManagersMap.has(managerId)) {
      eventManagersMap.set(managerId, {
        ...event.created_by.toObject(),
        events: []
      });
    }
    eventManagersMap.get(managerId).events.push(event);
  });

  const eventManagers = Array.from(eventManagersMap.values());
  const total = await Event.countDocuments(eventQuery);

  return {
    data: eventManagers,
    count: eventManagers.length,
    total,
    hasMore: (page * limit) < total
  };
}

/**
 * Search hotel managers and their rooms
 */
async function searchHotelManagers(filters) {
  const { location, date, startDate, endDate, hotelFacilities, priceRange, page = 1, limit = 10 } = filters;
  
  // Build room query
  let roomQuery = { is_available: true };
  
  if (location) {
    roomQuery.location = { $regex: new RegExp(location, 'i') };
  }

  if (priceRange) {
    const [minPrice, maxPrice] = priceRange.split('-').map(Number);
    if (minPrice) roomQuery.price_per_night = { $gte: minPrice };
    if (maxPrice) roomQuery.price_per_night = { ...roomQuery.price_per_night, $lte: maxPrice };
  }

  // Get available rooms
  const rooms = await HotelRoom.find(roomQuery)
    .populate('hotel_manager', 'name email profile_picture roles.hotel_manager contact_number')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  // Group rooms by hotel manager
  const hotelManagersMap = new Map();
  
  rooms.forEach(room => {
    const managerId = room.hotel_manager._id.toString();
    if (!hotelManagersMap.has(managerId)) {
      const manager = room.hotel_manager.toObject();
      
      // Filter by hotel facilities if specified
      if (hotelFacilities) {
        const facilities = manager.roles?.hotel_manager?.facilities || [];
        const requiredFacilities = Array.isArray(hotelFacilities) ? hotelFacilities : [hotelFacilities];
        const hasRequiredFacilities = requiredFacilities.every(facility => 
          facilities.some(f => f.toLowerCase().includes(facility.toLowerCase()))
        );
        
        if (!hasRequiredFacilities) return;
      }
      
      hotelManagersMap.set(managerId, {
        ...manager,
        rooms: []
      });
    }
    
    if (hotelManagersMap.has(managerId)) {
      hotelManagersMap.get(managerId).rooms.push(room);
    }
  });

  const hotelManagers = Array.from(hotelManagersMap.values());
  const total = await HotelRoom.countDocuments(roomQuery);

  return {
    data: hotelManagers,
    count: hotelManagers.length,
    total,
    hasMore: (page * limit) < total
  };
}

/**
 * Search tour guides
 */
async function searchTourGuides(filters) {
  const { location, date, priceRange, page = 1, limit = 10 } = filters;
  
  let tourGuideQuery = {
    primary_role: 'tour_guide',
    verification_status: 'verified',
    is_active: true
  };

  // Price range filter for hourly rate
  if (priceRange) {
    const [minPrice, maxPrice] = priceRange.split('-').map(Number);
    if (minPrice) tourGuideQuery['roles.tour_guide.hourly_rate'] = { $gte: minPrice };
    if (maxPrice) tourGuideQuery['roles.tour_guide.hourly_rate'] = { 
      ...tourGuideQuery['roles.tour_guide.hourly_rate'], 
      $lte: maxPrice 
    };
  }

  const tourGuides = await User.find(tourGuideQuery)
    .select('name email profile_picture roles.tour_guide contact_number')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await User.countDocuments(tourGuideQuery);

  return {
    data: tourGuides,
    count: tourGuides.length,
    total,
    hasMore: (page * limit) < total
  };
}

/**
 * Search all provider types
 */
async function searchAllProviders(filters) {
  const results = await Promise.all([
    searchFoodProviders({ ...filters, limit: 5 }),
    searchEventManagers({ ...filters, limit: 5 }),
    searchHotelManagers({ ...filters, limit: 5 }),
    searchTourGuides({ ...filters, limit: 5 })
  ]);

  return {
    foodProviders: results[0],
    eventManagers: results[1],
    hotelManagers: results[2],
    tourGuides: results[3],
    totalResults: results.reduce((sum, result) => sum + result.count, 0)
  };
}

/**
 * Get provider details by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getProviderDetails = async (req, res) => {
  try {
    const { providerId, type } = req.params;

    // Validate provider type
    const validTypes = ['food_provider', 'event_manager', 'hotel_manager', 'tour_guide'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid provider type. Must be one of: ${validTypes.join(', ')}`
      });
    }

    // Get provider details
    const provider = await User.findOne({
      _id: providerId,
      primary_role: type,
      verification_status: 'verified',
      is_active: true
    }).select('-password_hash');

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found or not verified'
      });
    }

    // Get additional data based on provider type
    let additionalData = {};
    
    switch (type) {
      case 'food_provider':
        additionalData.menuItems = await FoodMenu.find({ 
          provider_id: providerId, 
          is_available: true 
        });
        break;
      case 'event_manager':
        additionalData.events = await Event.find({ 
          created_by: providerId, 
          status: 'active' 
        });
        break;
      case 'hotel_manager':
        additionalData.rooms = await HotelRoom.find({ 
          hotel_manager: providerId, 
          is_available: true 
        });
        break;
    }

    return res.status(200).json({
      success: true,
      data: {
        provider,
        ...additionalData
      }
    });

  } catch (error) {
    console.error('Get provider details error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching provider details',
      error: error.message
    });
  }
};