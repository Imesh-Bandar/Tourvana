import User from '../../models/Auth/User.Model.js';
import FoodMenu from '../../models/Food/FoodMenu.Model.js';
import { getDistance } from 'geolib';

/**
 * Search food providers by location
 */
export const searchFoodProvidersByLocation = async (req, res) => {
  try {
    const { 
      latitude, 
      longitude, 
      radius = 10, // in kilometers
      cuisine_type,
      min_rating = 0,
      is_open = false,
      page = 1,
      limit = 10
    } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const userLocation = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    };

    // Build filter for food providers
    const filter = {
      primary_role: 'food_provider',
      'roles.food_provider.approval_status': 'approved',
      'roles.food_provider.location.coordinates.latitude': { $exists: true },
      'roles.food_provider.location.coordinates.longitude': { $exists: true }
    };

    if (cuisine_type) {
      filter['roles.food_provider.cuisine_type'] = { $in: [cuisine_type] };
    }

    // Get all food providers
    const providers = await User.find(filter)
      .select('name roles.food_provider location')
      .lean();

    // Filter by distance and other criteria
    const nearbyProviders = providers.filter(provider => {
      const providerLocation = provider.roles.food_provider.location.coordinates;
      
      if (!providerLocation.latitude || !providerLocation.longitude) {
        return false;
      }

      const distance = getDistance(
        userLocation,
        providerLocation
      ) / 1000; // Convert to kilometers

      return distance <= radius;
    });

    // Add distance to each provider
    const providersWithDistance = nearbyProviders.map(provider => {
      const providerLocation = provider.roles.food_provider.location.coordinates;
      const distance = getDistance(
        userLocation,
        providerLocation
      ) / 1000;

      return {
        ...provider,
        distance: Math.round(distance * 100) / 100 // Round to 2 decimal places
      };
    });

    // Sort by distance
    providersWithDistance.sort((a, b) => a.distance - b.distance);

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedProviders = providersWithDistance.slice(startIndex, endIndex);

    res.status(200).json({
      success: true,
      data: {
        providers: paginatedProviders,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(providersWithDistance.length / limit),
          total: providersWithDistance.length
        },
        search_params: {
          user_location: userLocation,
          radius: parseInt(radius),
          cuisine_type,
          min_rating: parseInt(min_rating)
        }
      }
    });

  } catch (error) {
    console.error('Location search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search food providers by location',
      error: error.message
    });
  }
};

/**
 * Search food items by location and other criteria
 */
export const searchFoodItemsByLocation = async (req, res) => {
  try {
    const { 
      latitude, 
      longitude, 
      radius = 10,
      cuisine_type,
      category,
      min_price,
      max_price,
      search_term,
      page = 1,
      limit = 10
    } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const userLocation = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    };

    // First, find nearby food providers
    const providerFilter = {
      primary_role: 'food_provider',
      'roles.food_provider.approval_status': 'approved',
      'roles.food_provider.location.coordinates.latitude': { $exists: true },
      'roles.food_provider.location.coordinates.longitude': { $exists: true }
    };

    if (cuisine_type) {
      providerFilter['roles.food_provider.cuisine_type'] = { $in: [cuisine_type] };
    }

    const providers = await User.find(providerFilter)
      .select('_id roles.food_provider location')
      .lean();

    // Filter providers by distance
    const nearbyProviderIds = providers
      .filter(provider => {
        const providerLocation = provider.roles.food_provider.location.coordinates;
        
        if (!providerLocation.latitude || !providerLocation.longitude) {
          return false;
        }

        const distance = getDistance(
          userLocation,
          providerLocation
        ) / 1000;

        return distance <= radius;
      })
      .map(provider => provider._id);

    // Build food items filter
    const foodFilter = {
      provider_id: { $in: nearbyProviderIds },
      is_available: true
    };

    if (category) {
      foodFilter.category = { $regex: category, $options: 'i' };
    }

    if (min_price || max_price) {
      foodFilter.price = {};
      if (min_price) foodFilter.price.$gte = parseFloat(min_price);
      if (max_price) foodFilter.price.$lte = parseFloat(max_price);
    }

    if (search_term) {
      foodFilter.$or = [
        { name: { $regex: search_term, $options: 'i' } },
        { description: { $regex: search_term, $options: 'i' } },
        { ingredients: { $in: [new RegExp(search_term, 'i')] } }
      ];
    }

    // Get food items with provider info
    const foodItems = await FoodMenu.find(foodFilter)
      .populate('provider_id', 'name roles.food_provider.business_name location')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Add distance to each food item
    const foodItemsWithDistance = foodItems.map(item => {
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

    // Sort by distance
    foodItemsWithDistance.sort((a, b) => a.distance - b.distance);

    const total = await FoodMenu.countDocuments(foodFilter);

    res.status(200).json({
      success: true,
      data: {
        food_items: foodItemsWithDistance,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        },
        search_params: {
          user_location: userLocation,
          radius: parseInt(radius),
          cuisine_type,
          category,
          min_price,
          max_price,
          search_term
        }
      }
    });

  } catch (error) {
    console.error('Food items location search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search food items by location',
      error: error.message
    });
  }
};

/**
 * Get nearby food providers with their menu items
 */
export const getNearbyProvidersWithMenu = async (req, res) => {
  try {
    const { 
      latitude, 
      longitude, 
      radius = 5,
      cuisine_type,
      page = 1,
      limit = 5
    } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const userLocation = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    };

    // Find nearby providers
    const providerFilter = {
      primary_role: 'food_provider',
      'roles.food_provider.approval_status': 'approved',
      'roles.food_provider.location.coordinates.latitude': { $exists: true },
      'roles.food_provider.location.coordinates.longitude': { $exists: true }
    };

    if (cuisine_type) {
      providerFilter['roles.food_provider.cuisine_type'] = { $in: [cuisine_type] };
    }

    const providers = await User.find(providerFilter)
      .select('name roles.food_provider location')
      .lean();

    // Filter by distance and add distance
    const nearbyProviders = providers
      .filter(provider => {
        const providerLocation = provider.roles.food_provider.location.coordinates;
        
        if (!providerLocation.latitude || !providerLocation.longitude) {
          return false;
        }

        const distance = getDistance(
          userLocation,
          providerLocation
        ) / 1000;

        return distance <= radius;
      })
      .map(provider => {
        const providerLocation = provider.roles.food_provider.location.coordinates;
        const distance = getDistance(
          userLocation,
          providerLocation
        ) / 1000;

        return {
          ...provider,
          distance: Math.round(distance * 100) / 100
        };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice((page - 1) * limit, page * limit);

    // Get menu items for each provider
    const providersWithMenu = await Promise.all(
      nearbyProviders.map(async (provider) => {
        const menuItems = await FoodMenu.find({
          provider_id: provider._id,
          is_available: true
        }).select('name description price category image_url')
         .limit(5)
         .lean();

        return {
          ...provider,
          menu_items: menuItems
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        providers: providersWithMenu,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(nearbyProviders.length / limit),
          total: nearbyProviders.length
        },
        search_params: {
          user_location: userLocation,
          radius: parseInt(radius),
          cuisine_type
        }
      }
    });

  } catch (error) {
    console.error('Nearby providers with menu error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get nearby providers with menu',
      error: error.message
    });
  }
};