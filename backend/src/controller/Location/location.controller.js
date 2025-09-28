import { googleMapsConfig } from '../../config/googlemaps.config.js';
import User from '../../models/Auth/User.Model.js';

// Update user location
export const updateUserLocation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { latitude, longitude, address, is_public = false } = req.body;

    // Validate coordinates
    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates provided'
      });
    }

    // Reverse geocoding to get address if not provided
    let formattedAddress = address;
    if (!formattedAddress) {
      try {
        const response = await googleMapsConfig.client.reverseGeocode({
          params: {
            latlng: { lat: latitude, lng: longitude },
            key: googleMapsConfig.apiKey,
          },
        });

        if (response.data.results && response.data.results.length > 0) {
          formattedAddress = response.data.results[0].formatted_address;
        }
      } catch (error) {
        console.error('Reverse geocoding error:', error);
      }
    }

    // Update user location
    const user = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          'location.coordinates.latitude': latitude,
          'location.coordinates.longitude': longitude,
          'location.address.formatted_address': formattedAddress,
          'location.is_location_public': is_public,
          'location.last_location_update': new Date()
        }
      },
      { new: true, select: '-password_hash' }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: {
        location: user.location
      }
    });

  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update location',
      error: error.message
    });
  }
};

// Get nearby users
export const getNearbyUsers = async (req, res) => {
  try {
    const userId = req.user.id;
    const { latitude, longitude, radius = 10000, limit = 20 } = req.query;

    // Get current user's location
    const currentUser = await User.findById(userId, 'location');
    if (!currentUser || !currentUser.location.coordinates.latitude) {
      return res.status(400).json({
        success: false,
        message: 'User location not found. Please update your location first.'
      });
    }

    const userLat = parseFloat(latitude) || currentUser.location.coordinates.latitude;
    const userLng = parseFloat(longitude) || currentUser.location.coordinates.longitude;
    const searchRadius = parseInt(radius);

    // Find users within radius using MongoDB geospatial query
    const nearbyUsers = await User.find({
      _id: { $ne: userId }, // Exclude current user
      'location.coordinates.latitude': {
        $exists: true,
        $ne: null
      },
      'location.coordinates.longitude': {
        $exists: true,
        $ne: null
      },
      'location.is_location_public': true,
      $expr: {
        $lte: [
          {
            $multiply: [
              6371, // Earth's radius in kilometers
              {
                $acos: {
                  $add: [
                    {
                      $multiply: [
                        { $sin: { $degreesToRadians: '$location.coordinates.latitude' } },
                        { $sin: { $degreesToRadians: userLat } }
                      ]
                    },
                    {
                      $multiply: [
                        { $cos: { $degreesToRadians: '$location.coordinates.latitude' } },
                        { $cos: { $degreesToRadians: userLat } },
                        { $cos: { $degreesToRadians: { $subtract: ['$location.coordinates.longitude', userLng] } } }
                      ]
                    }
                  ]
                }
              }
            ]
          },
          searchRadius / 1000 // Convert meters to kilometers
        ]
      }
    })
    .select('name email primary_role location')
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        nearby_users: nearbyUsers,
        search_center: {
          latitude: userLat,
          longitude: userLng
        },
        radius: searchRadius
      }
    });

  } catch (error) {
    console.error('Get nearby users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get nearby users',
      error: error.message
    });
  }
};

// Search places using Google Places API
export const searchPlaces = async (req, res) => {
  try {
    const { query, location, radius = 5000, type } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchParams = {
      query: query,
      key: googleMapsConfig.apiKey,
      radius: parseInt(radius)
    };

    // Add location if provided
    if (location) {
      const [lat, lng] = location.split(',').map(coord => parseFloat(coord.trim()));
      if (!isNaN(lat) && !isNaN(lng)) {
        searchParams.location = { lat, lng };
      }
    } else {
      // Use default location
      searchParams.location = googleMapsConfig.defaultLocation;
    }

    // Add type filter if provided
    if (type) {
      searchParams.type = type;
    }

    const response = await googleMapsConfig.client.textSearch({
      params: searchParams
    });

    const places = response.data.results.map(place => ({
      place_id: place.place_id,
      name: place.name,
      formatted_address: place.formatted_address,
      geometry: place.geometry,
      rating: place.rating,
      price_level: place.price_level,
      types: place.types,
      photos: place.photos
    }));

    res.json({
      success: true,
      data: {
        places,
        search_query: query,
        search_location: searchParams.location,
        radius: searchParams.radius
      }
    });

  } catch (error) {
    console.error('Search places error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search places',
      error: error.message
    });
  }
};

// Get place details
export const getPlaceDetails = async (req, res) => {
  try {
    const { place_id } = req.params;
    const { fields = 'name,formatted_address,geometry,rating,price_level,types,photos,reviews' } = req.query;

    if (!place_id) {
      return res.status(400).json({
        success: false,
        message: 'Place ID is required'
      });
    }

    const response = await googleMapsConfig.client.placeDetails({
      params: {
        place_id: place_id,
        fields: fields.split(','),
        key: googleMapsConfig.apiKey
      }
    });

    res.json({
      success: true,
      data: {
        place: response.data.result
      }
    });

  } catch (error) {
    console.error('Get place details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get place details',
      error: error.message
    });
  }
};

// Get directions between two points
export const getDirections = async (req, res) => {
  try {
    const { origin, destination, mode = 'driving' } = req.query;

    if (!origin || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Origin and destination are required'
      });
    }

    const response = await googleMapsConfig.client.directions({
      params: {
        origin: origin,
        destination: destination,
        mode: mode,
        key: googleMapsConfig.apiKey
      }
    });

    const route = response.data.routes[0];
    const leg = route.legs[0];

    res.json({
      success: true,
      data: {
        distance: leg.distance,
        duration: leg.duration,
        start_address: leg.start_address,
        end_address: leg.end_address,
        steps: leg.steps.map(step => ({
          instruction: step.html_instructions,
          distance: step.distance,
          duration: step.duration,
          start_location: step.start_location,
          end_location: step.end_location
        })),
        overview_polyline: route.overview_polyline
      }
    });

  } catch (error) {
    console.error('Get directions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get directions',
      error: error.message
    });
  }
};

// Get user's current location
export const getUserLocation = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId, 'location name email');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.location.coordinates.latitude) {
      return res.status(404).json({
        success: false,
        message: 'User location not set'
      });
    }

    res.json({
      success: true,
      data: {
        location: user.location,
        user: {
          name: user.name,
          email: user.email
        }
      }
    });

  } catch (error) {
    console.error('Get user location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user location',
      error: error.message
    });
  }
};