import FoodProvider from "../../models/Food/FoodProvider.Model.js";
import FoodMenu from "../../models/Food/FoodMenu.Model.js";

/**
 * Universal search for food providers and items
 * Supports text search, location-based search, and filters
 */
export const universalSearch = async (req, res) => {
  try {
    const {
      query,           // Text search query
      latitude,        // User's latitude
      longitude,       // User's longitude
      radius,          // Search radius in km (default 10)
      cuisine_types,   // Array of cuisine types
      features,        // Array of features (delivery, takeaway, etc.)
      min_rating,      // Minimum rating filter
      max_delivery_fee,// Maximum delivery fee
      sort_by,         // 'distance', 'rating', 'delivery_fee', 'popularity'
      page = 1,
      limit = 20
    } = req.query;

    const searchFilters = { is_active: true };
    const aggregatePipeline = [];

    // Location-based search if coordinates provided
    if (latitude && longitude) {
      const coordinates = [parseFloat(longitude), parseFloat(latitude)];
      const maxDistance = (radius ? parseFloat(radius) : 10) * 1000; // Convert km to meters

      aggregatePipeline.push({
        $geoNear: {
          near: {
            type: "Point",
            coordinates: coordinates
          },
          distanceField: "distance",
          maxDistance: maxDistance,
          spherical: true,
          query: searchFilters
        }
      });
    } else {
      // If no location, start with match
      aggregatePipeline.push({ $match: searchFilters });
    }

    // Text search if query provided
    if (query) {
      aggregatePipeline.push({
        $match: {
          $text: { $search: query }
        }
      });
      
      // Add text score for relevance
      aggregatePipeline.push({
        $addFields: {
          score: { $meta: "textScore" }
        }
      });
    }

    // Filter by cuisine types
    if (cuisine_types) {
      const cuisineArray = Array.isArray(cuisine_types) ? cuisine_types : [cuisine_types];
      aggregatePipeline.push({
        $match: {
          cuisine_types: { $in: cuisineArray }
        }
      });
    }

    // Filter by features
    if (features) {
      const featureArray = Array.isArray(features) ? features : [features];
      aggregatePipeline.push({
        $match: {
          features: { $all: featureArray }
        }
      });
    }

    // Filter by minimum rating
    if (min_rating) {
      aggregatePipeline.push({
        $match: {
          'rating.average': { $gte: parseFloat(min_rating) }
        }
      });
    }

    // Filter by maximum delivery fee
    if (max_delivery_fee) {
      aggregatePipeline.push({
        $match: {
          delivery_fee: { $lte: parseFloat(max_delivery_fee) }
        }
      });
    }

    // Lookup popular items for each provider
    aggregatePipeline.push({
      $lookup: {
        from: 'food_items',
        let: { providerId: '$user_id', popularItems: '$popular_items' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$provider_id', '$$providerId'] },
                  { $in: ['$_id', { $ifNull: ['$$popularItems', []] }] }
                ]
              }
            }
          },
          { $limit: 3 },
          {
            $project: {
              name: 1,
              price: 1,
              category: 1,
              image_url: 1
            }
          }
        ],
        as: 'popular_menu_items'
      }
    });

    // Add calculated fields
    aggregatePipeline.push({
      $addFields: {
        distance_km: {
          $cond: {
            if: { $gt: ['$distance', 0] },
            then: { $divide: ['$distance', 1000] },
            else: null
          }
        },
        is_open: true // You can implement actual hours checking here
      }
    });

    // Sorting
    let sortCriteria = {};
    switch (sort_by) {
      case 'distance':
        sortCriteria = { distance: 1 };
        break;
      case 'rating':
        sortCriteria = { 'rating.average': -1, 'rating.count': -1 };
        break;
      case 'delivery_fee':
        sortCriteria = { delivery_fee: 1 };
        break;
      case 'popularity':
        sortCriteria = { 'rating.count': -1 };
        break;
      default:
        if (query) {
          sortCriteria = { score: -1 }; // Sort by text relevance if search query
        } else if (latitude && longitude) {
          sortCriteria = { distance: 1 }; // Sort by distance if location provided
        } else {
          sortCriteria = { 'rating.average': -1 }; // Default to rating
        }
    }
    aggregatePipeline.push({ $sort: sortCriteria });

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    aggregatePipeline.push({ $skip: skip });
    aggregatePipeline.push({ $limit: parseInt(limit) });

    // Execute the aggregation
    const providers = await FoodProvider.aggregate(aggregatePipeline);

    // Get total count for pagination
    const countPipeline = aggregatePipeline.slice(0, -2); // Remove skip and limit
    countPipeline.push({ $count: 'total' });
    const countResult = await FoodProvider.aggregate(countPipeline);
    const totalCount = countResult[0]?.total || 0;

    return res.status(200).json({
      success: true,
      data: {
        providers: providers,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(totalCount / parseInt(limit)),
          total_items: totalCount,
          items_per_page: parseInt(limit)
        },
        search_criteria: {
          query,
          location: latitude && longitude ? { latitude, longitude } : null,
          radius: radius || 10,
          filters: {
            cuisine_types,
            features,
            min_rating,
            max_delivery_fee
          }
        }
      }
    });
  } catch (error) {
    console.error("Universal search error:", error);
    return res.status(500).json({
      success: false,
      message: "Error performing search",
      error: error.message
    });
  }
};

/**
 * Search food items across all providers
 */
export const searchFoodItems = async (req, res) => {
  try {
    const {
      query,
      category,
      min_price,
      max_price,
      dietary_info,
      provider_id,
      latitude,
      longitude,
      radius = 10,
      page = 1,
      limit = 20
    } = req.query;

    const pipeline = [];

    // Basic filters
    const matchStage = { is_available: true };
    
    if (query) {
      matchStage.$or = [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { ingredients: { $in: [new RegExp(query, 'i')] } }
      ];
    }

    if (category) {
      matchStage.category = { $regex: category, $options: 'i' };
    }

    if (min_price || max_price) {
      matchStage.price = {};
      if (min_price) matchStage.price.$gte = parseFloat(min_price);
      if (max_price) matchStage.price.$lte = parseFloat(max_price);
    }

    if (dietary_info) {
      const dietaryArray = Array.isArray(dietary_info) ? dietary_info : [dietary_info];
      matchStage.dietary_info = { $in: dietaryArray };
    }

    if (provider_id) {
      matchStage.provider_id = mongoose.Types.ObjectId(provider_id);
    }

    pipeline.push({ $match: matchStage });

    // Join with provider information
    pipeline.push({
      $lookup: {
        from: 'foodproviders',
        localField: 'provider_id',
        foreignField: 'user_id',
        as: 'provider'
      }
    });

    pipeline.push({ $unwind: '$provider' });

    // Filter by location if provided
    if (latitude && longitude) {
      const maxDistance = parseFloat(radius) * 1000; // Convert km to meters
      
      pipeline.push({
        $match: {
          'provider.is_active': true,
          'provider.location': {
            $geoWithin: {
              $centerSphere: [
                [parseFloat(longitude), parseFloat(latitude)],
                maxDistance / 6378100 // Convert to radians
              ]
            }
          }
        }
      });

      // Calculate distance
      pipeline.push({
        $addFields: {
          distance: {
            $let: {
              vars: {
                lat1: parseFloat(latitude),
                lon1: parseFloat(longitude),
                lat2: { $arrayElemAt: ['$provider.location.coordinates', 1] },
                lon2: { $arrayElemAt: ['$provider.location.coordinates', 0] }
              },
              in: {
                $multiply: [
                  6371,
                  {
                    $acos: {
                      $add: [
                        {
                          $multiply: [
                            { $sin: { $multiply: ['$$lat1', 0.0174533] } },
                            { $sin: { $multiply: ['$$lat2', 0.0174533] } }
                          ]
                        },
                        {
                          $multiply: [
                            { $cos: { $multiply: ['$$lat1', 0.0174533] } },
                            { $cos: { $multiply: ['$$lat2', 0.0174533] } },
                            {
                              $cos: {
                                $subtract: [
                                  { $multiply: ['$$lon2', 0.0174533] },
                                  { $multiply: ['$$lon1', 0.0174533] }
                                ]
                              }
                            }
                          ]
                        }
                      ]
                    }
                  }
                ]
              }
            }
          }
        }
      });

      pipeline.push({ $sort: { distance: 1 } });
    }

    // Format output
    pipeline.push({
      $project: {
        _id: 1,
        name: 1,
        description: 1,
        price: 1,
        category: 1,
        image_url: 1,
        ingredients: 1,
        dietary_info: 1,
        provider: {
          _id: '$provider._id',
          business_name: '$provider.business_name',
          rating: '$provider.rating',
          delivery_fee: '$provider.delivery_fee',
          minimum_order: '$provider.minimum_order',
          preparation_time: '$provider.preparation_time',
          distance_km: { $round: ['$distance', 2] }
        }
      }
    });

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get total count
    const countPipeline = [...pipeline];
    countPipeline.push({ $count: 'total' });
    const countResult = await FoodMenu.aggregate(countPipeline);
    const totalCount = countResult[0]?.total || 0;

    // Add pagination to main pipeline
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: parseInt(limit) });

    const items = await FoodMenu.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      data: {
        items: items,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(totalCount / parseInt(limit)),
          total_items: totalCount,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error("Food items search error:", error);
    return res.status(500).json({
      success: false,
      message: "Error searching food items",
      error: error.message
    });
  }
};

/**
 * Get providers by date and time availability
 */
export const searchByDateTime = async (req, res) => {
  try {
    const {
      date,           // YYYY-MM-DD
      time,           // HH:MM
      latitude,
      longitude,
      radius = 10
    } = req.query;

    if (!date || !time) {
      return res.status(400).json({
        success: false,
        message: "Date and time are required"
      });
    }

    const searchDate = new Date(date);
    const dayOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][searchDate.getDay()];
    const [hours, minutes] = time.split(':');
    const searchTime = `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;

    const pipeline = [
      {
        $match: {
          is_active: true,
          operating_hours: {
            $elemMatch: {
              day: dayOfWeek,
              isClosed: false,
              open: { $lte: searchTime },
              close: { $gte: searchTime }
            }
          }
        }
      }
    ];

    // Add location filter if provided
    if (latitude && longitude) {
      pipeline.unshift({
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          distanceField: "distance",
          maxDistance: parseFloat(radius) * 1000,
          spherical: true,
          query: { is_active: true }
        }
      });

      pipeline.push({
        $addFields: {
          distance_km: { $divide: ['$distance', 1000] }
        }
      });
    }

    // Add provider details
    pipeline.push({
      $project: {
        business_name: 1,
        description: 1,
        cuisine_types: 1,
        rating: 1,
        delivery_fee: 1,
        minimum_order: 1,
        preparation_time: 1,
        features: 1,
        distance_km: { $round: ['$distance_km', 2] },
        operating_hours: {
          $filter: {
            input: '$operating_hours',
            as: 'hours',
            cond: { $eq: ['$$hours.day', dayOfWeek] }
          }
        }
      }
    });

    const providers = await FoodProvider.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      data: {
        providers: providers,
        search_criteria: {
          date: date,
          time: time,
          day: dayOfWeek,
          location: latitude && longitude ? { latitude, longitude, radius } : null
        }
      }
    });
  } catch (error) {
    console.error("Date/time search error:", error);
    return res.status(500).json({
      success: false,
      message: "Error searching by date and time",
      error: error.message
    });
  }
};

/**
 * Autocomplete search suggestions
 */
export const getSearchSuggestions = async (req, res) => {
  try {
    const { query, type = 'all' } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Query must be at least 2 characters"
      });
    }

    const suggestions = {
      providers: [],
      items: [],
      cuisines: []
    };

    // Search providers
    if (type === 'all' || type === 'providers') {
      const providers = await FoodProvider.find({
        business_name: { $regex: query, $options: 'i' },
        is_active: true
      })
      .select('business_name cuisine_types rating')
      .limit(5);
      
      suggestions.providers = providers;
    }

    // Search food items
    if (type === 'all' || type === 'items') {
      const items = await FoodMenu.find({
        name: { $regex: query, $options: 'i' },
        is_available: true
      })
      .select('name category price')
      .limit(5);
      
      suggestions.items = items;
    }

    // Get cuisine type suggestions
    if (type === 'all' || type === 'cuisines') {
      const cuisines = await FoodProvider.distinct('cuisine_types', {
        cuisine_types: { $regex: query, $options: 'i' },
        is_active: true
      });
      
      suggestions.cuisines = cuisines.slice(0, 5);
    }

    return res.status(200).json({
      success: true,
      data: suggestions
    });
  } catch (error) {
    console.error("Search suggestions error:", error);
    return res.status(500).json({
      success: false,
      message: "Error getting search suggestions",
      error: error.message
    });
  }
};

export default {
  universalSearch,
  searchFoodItems,
  searchByDateTime,
  getSearchSuggestions
};