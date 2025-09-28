import googleMapsClient, {
  GOOGLE_MAPS_CONFIG,
  validateGoogleMapsConfig,
  formatCoordinates,
  calculateDistance,
  formatPlaceDetails,
  handleGoogleMapsError,
  isWithinSriLankaBounds
} from '../../config/googlemaps.config.js';
import User from '../../models/Auth/User.Model.js';
import ServiceArea from '../../models/Location/Location.model.js';

// Geocode Address
export const geocodeAddress = async (req, res) => {
  try {
    validateGoogleMapsConfig();

    const { address, region = GOOGLE_MAPS_CONFIG.DEFAULT_REGION } = req.body;

    if (!address) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Address is required'
        }
      });
    }

    const response = await googleMapsClient.geocode({
      params: {
        address,
        region,
        key: GOOGLE_MAPS_CONFIG.API_KEY,
        language: GOOGLE_MAPS_CONFIG.DEFAULT_LANGUAGE
      }
    });

    if (response.data.status !== 'OK') {
      return res.status(400).json(handleGoogleMapsError(response));
    }

    const results = response.data.results.map(result => ({
      formatted_address: result.formatted_address,
      coordinates: {
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng
      },
      place_id: result.place_id,
      types: result.types,
      address_components: result.address_components,
      location_type: result.geometry.location_type,
      viewport: result.geometry.viewport,
      partial_match: result.partial_match || false
    }));

    res.json({
      success: true,
      message: 'Address geocoded successfully',
      data: {
        results,
        status: response.data.status
      }
    });

  } catch (error) {
    console.error('Error geocoding address:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GEOCODING_FAILED',
        message: 'Failed to geocode address',
        details: error.message
      }
    });
  }
};

// Reverse Geocode Coordinates
export const reverseGeocode = async (req, res) => {
  try {
    validateGoogleMapsConfig();

    const { latitude, longitude, result_type } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Latitude and longitude are required'
        }
      });
    }

    // Validate coordinates
    try {
      formatCoordinates(latitude, longitude);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COORDINATES',
          message: error.message
        }
      });
    }

    const params = {
      latlng: `${latitude},${longitude}`,
      key: GOOGLE_MAPS_CONFIG.API_KEY,
      language: GOOGLE_MAPS_CONFIG.DEFAULT_LANGUAGE
    };

    if (result_type) {
      params.result_type = Array.isArray(result_type) ? result_type.join('|') : result_type;
    }

    const response = await googleMapsClient.reverseGeocode({ params });

    if (response.data.status !== 'OK') {
      return res.status(400).json(handleGoogleMapsError(response));
    }

    const results = response.data.results.map(result => ({
      formatted_address: result.formatted_address,
      place_id: result.place_id,
      types: result.types,
      address_components: result.address_components
    }));

    res.json({
      success: true,
      message: 'Coordinates reverse geocoded successfully',
      data: {
        results,
        status: response.data.status
      }
    });

  } catch (error) {
    console.error('Error reverse geocoding:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'REVERSE_GEOCODING_FAILED',
        message: 'Failed to reverse geocode coordinates',
        details: error.message
      }
    });
  }
};

// Search Places
export const searchPlaces = async (req, res) => {
  try {
    validateGoogleMapsConfig();

    const { 
      query, 
      location, 
      radius = GOOGLE_MAPS_CONFIG.PLACES.SEARCH_RADIUS,
      type,
      min_price,
      max_price,
      open_now
    } = req.body;

    if (!query && !location) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Either query or location is required'
        }
      });
    }

    const params = {
      key: GOOGLE_MAPS_CONFIG.API_KEY,
      language: GOOGLE_MAPS_CONFIG.DEFAULT_LANGUAGE
    };

    if (query) {
      params.query = query;
    }

    if (location) {
      if (typeof location === 'string') {
        params.location = location;
      } else if (location.latitude && location.longitude) {
        params.location = `${location.latitude},${location.longitude}`;
      }
    }

    if (radius) params.radius = radius;
    if (type) params.type = type;
    if (min_price) params.minprice = min_price;
    if (max_price) params.maxprice = max_price;
    if (open_now) params.opennow = open_now;

    let response;
    if (query) {
      response = await googleMapsClient.textSearch({ params });
    } else {
      response = await googleMapsClient.placesNearby({ params });
    }

    if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
      return res.status(400).json(handleGoogleMapsError(response));
    }

    const results = response.data.results.map(place => formatPlaceDetails(place));

    res.json({
      success: true,
      message: 'Places search completed successfully',
      data: {
        results,
        status: response.data.status,
        next_page_token: response.data.next_page_token || null
      }
    });

  } catch (error) {
    console.error('Error searching places:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PLACES_SEARCH_FAILED',
        message: 'Failed to search places',
        details: error.message
      }
    });
  }
};

// Get Place Details
export const getPlaceDetails = async (req, res) => {
  try {
    validateGoogleMapsConfig();

    const { place_id } = req.params;
    const { fields } = req.query;

    if (!place_id) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Place ID is required'
        }
      });
    }

    const params = {
      place_id,
      key: GOOGLE_MAPS_CONFIG.API_KEY,
      language: GOOGLE_MAPS_CONFIG.DEFAULT_LANGUAGE
    };

    if (fields) {
      params.fields = fields;
    }

    const response = await googleMapsClient.placeDetails({ params });

    if (response.data.status !== 'OK') {
      return res.status(400).json(handleGoogleMapsError(response));
    }

    const placeDetails = formatPlaceDetails(response.data.result);

    res.json({
      success: true,
      message: 'Place details retrieved successfully',
      data: placeDetails
    });

  } catch (error) {
    console.error('Error getting place details:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'PLACE_DETAILS_FAILED',
        message: 'Failed to get place details',
        details: error.message
      }
    });
  }
};

// Calculate Distance Matrix
export const calculateDistanceMatrix = async (req, res) => {
  try {
    validateGoogleMapsConfig();

    const { origins, destinations, mode = 'driving', units = 'metric', avoid } = req.body;

    if (!origins || !destinations) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Origins and destinations are required'
        }
      });
    }

    const params = {
      origins: Array.isArray(origins) ? origins : [origins],
      destinations: Array.isArray(destinations) ? destinations : [destinations],
      mode,
      units,
      key: GOOGLE_MAPS_CONFIG.API_KEY,
      language: GOOGLE_MAPS_CONFIG.DEFAULT_LANGUAGE
    };

    if (avoid) {
      params.avoid = Array.isArray(avoid) ? avoid : [avoid];
    }

    const response = await googleMapsClient.distancematrix({ params });

    if (response.data.status !== 'OK') {
      return res.status(400).json(handleGoogleMapsError(response));
    }

    const results = response.data.rows.map((row, originIndex) => ({
      origin_index: originIndex,
      origin_address: response.data.origin_addresses[originIndex],
      elements: row.elements.map((element, destIndex) => ({
        destination_index: destIndex,
        destination_address: response.data.destination_addresses[destIndex],
        distance: element.distance ? {
          text: element.distance.text,
          value: element.distance.value // in meters
        } : null,
        duration: element.duration ? {
          text: element.duration.text,
          value: element.duration.value // in seconds
        } : null,
        duration_in_traffic: element.duration_in_traffic ? {
          text: element.duration_in_traffic.text,
          value: element.duration_in_traffic.value
        } : null,
        status: element.status
      }))
    }));

    res.json({
      success: true,
      message: 'Distance matrix calculated successfully',
      data: {
        results,
        status: response.data.status
      }
    });

  } catch (error) {
    console.error('Error calculating distance matrix:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DISTANCE_MATRIX_FAILED',
        message: 'Failed to calculate distance matrix',
        details: error.message
      }
    });
  }
};

// Get Directions
export const getDirections = async (req, res) => {
  try {
    validateGoogleMapsConfig();

    const { 
      origin, 
      destination, 
      mode = 'driving', 
      waypoints, 
      avoid, 
      units = 'metric',
      alternatives = false 
    } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Origin and destination are required'
        }
      });
    }

    const params = {
      origin,
      destination,
      mode,
      units,
      alternatives,
      key: GOOGLE_MAPS_CONFIG.API_KEY,
      language: GOOGLE_MAPS_CONFIG.DEFAULT_LANGUAGE
    };

    if (waypoints) {
      params.waypoints = Array.isArray(waypoints) ? waypoints : [waypoints];
    }

    if (avoid) {
      params.avoid = Array.isArray(avoid) ? avoid : [avoid];
    }

    const response = await googleMapsClient.directions({ params });

    if (response.data.status !== 'OK') {
      return res.status(400).json(handleGoogleMapsError(response));
    }

    const routes = response.data.routes.map(route => ({
      summary: route.summary,
      legs: route.legs.map(leg => ({
        distance: leg.distance,
        duration: leg.duration,
        duration_in_traffic: leg.duration_in_traffic,
        start_location: leg.start_location,
        end_location: leg.end_location,
        start_address: leg.start_address,
        end_address: leg.end_address,
        steps: leg.steps.map(step => ({
          distance: step.distance,
          duration: step.duration,
          start_location: step.start_location,
          end_location: step.end_location,
          html_instructions: step.html_instructions,
          polyline: step.polyline,
          travel_mode: step.travel_mode
        }))
      })),
      overview_polyline: route.overview_polyline,
      bounds: route.bounds,
      copyrights: route.copyrights,
      warnings: route.warnings
    }));

    res.json({
      success: true,
      message: 'Directions retrieved successfully',
      data: {
        routes,
        status: response.data.status
      }
    });

  } catch (error) {
    console.error('Error getting directions:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'DIRECTIONS_FAILED',
        message: 'Failed to get directions',
        details: error.message
      }
    });
  }
};

// Update User Location
export const updateUserLocation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      formatted_address,
      street_address,
      city,
      state,
      postal_code,
      country,
      latitude,
      longitude,
      google_place_id 
    } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Latitude and longitude are required'
        }
      });
    }

    // Validate coordinates
    try {
      formatCoordinates(latitude, longitude);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COORDINATES',
          message: error.message
        }
      });
    }

    // Check if coordinates are within Sri Lanka (optional warning)
    const isWithinBounds = isWithinSriLankaBounds(latitude, longitude);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found'
        }
      });
    }

    // Update user location
    user.location = {
      formatted_address,
      street_address,
      city,
      state,
      postal_code,
      country: country || 'Sri Lanka',
      coordinates: {
        latitude,
        longitude
      },
      google_place_id,
      is_verified: false,
      updated_at: new Date()
    };

    await user.save();

    res.json({
      success: true,
      message: 'User location updated successfully',
      data: {
        location: user.location,
        within_sri_lanka_bounds: isWithinBounds
      },
      ...(isWithinBounds ? {} : {
        warning: 'Location appears to be outside Sri Lanka'
      })
    });

  } catch (error) {
    console.error('Error updating user location:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'LOCATION_UPDATE_FAILED',
        message: 'Failed to update user location',
        details: error.message
      }
    });
  }
};

// Get Nearby Service Providers
export const getNearbyServiceProviders = async (req, res) => {
  try {
    const { 
      latitude, 
      longitude, 
      radius = 10, // km
      service_type,
      limit = 20 
    } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Latitude and longitude are required'
        }
      });
    }

    // Validate coordinates
    try {
      formatCoordinates(parseFloat(latitude), parseFloat(longitude));
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COORDINATES',
          message: error.message
        }
      });
    }

    const query = {
      'location.coordinates.latitude': { $exists: true },
      'location.coordinates.longitude': { $exists: true },
      is_active: true
    };

    if (service_type) {
      query.primary_role = service_type;
    } else {
      query.primary_role = { 
        $in: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'] 
      };
    }

    const providers = await User.find(query)
      .select('name email primary_role contact_number location business_location')
      .limit(parseInt(limit));

    // Filter by distance and calculate distances
    const nearbyProviders = providers
      .map(provider => {
        const providerLat = provider.business_location?.coordinates?.latitude || 
                          provider.location?.coordinates?.latitude;
        const providerLng = provider.business_location?.coordinates?.longitude || 
                          provider.location?.coordinates?.longitude;

        if (!providerLat || !providerLng) return null;

        const distance = calculateDistance(
          parseFloat(latitude),
          parseFloat(longitude),
          providerLat,
          providerLng
        );

        return {
          ...provider.toObject(),
          distance: Math.round(distance * 100) / 100 // Round to 2 decimal places
        };
      })
      .filter(provider => provider && provider.distance <= parseFloat(radius))
      .sort((a, b) => a.distance - b.distance);

    res.json({
      success: true,
      message: 'Nearby service providers retrieved successfully',
      data: {
        providers: nearbyProviders,
        search_location: {
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude)
        },
        search_radius: parseFloat(radius),
        total_found: nearbyProviders.length
      }
    });

  } catch (error) {
    console.error('Error getting nearby service providers:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'NEARBY_SEARCH_FAILED',
        message: 'Failed to get nearby service providers',
        details: error.message
      }
    });
  }
};