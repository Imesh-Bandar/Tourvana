import FoodProvider from "../../models/Food/FoodProvider.Model.js";
import { Client } from "@googlemaps/google-maps-services-js";
import geolib from "geolib";

const googleMapsClient = new Client({});

/**
 * Get nearby food providers based on user location
 */
export const getNearbyProviders = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      radius = 10, // km
      limit = 20
    } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude are required"
      });
    }

    const coordinates = [parseFloat(longitude), parseFloat(latitude)];
    const maxDistance = parseFloat(radius) * 1000; // Convert to meters

    // Find providers within radius
    const providers = await FoodProvider.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: coordinates
          },
          distanceField: "distance",
          maxDistance: maxDistance,
          spherical: true,
          query: { is_active: true }
        }
      },
      {
        $addFields: {
          distance_km: { $divide: ['$distance', 1000] }
        }
      },
      {
        $project: {
          business_name: 1,
          description: 1,
          location: 1,
          cuisine_types: 1,
          rating: 1,
          delivery_fee: 1,
          minimum_order: 1,
          preparation_time: 1,
          features: 1,
          images: 1,
          distance_km: { $round: ['$distance_km', 2] },
          is_featured: 1,
          operating_hours: 1
        }
      },
      { $limit: parseInt(limit) }
    ]);

    // Format for map display
    const mapData = providers.map(provider => ({
      id: provider._id,
      position: {
        lat: provider.location.coordinates[1],
        lng: provider.location.coordinates[0]
      },
      info: {
        name: provider.business_name,
        description: provider.description,
        address: provider.location.address.formatted,
        rating: provider.rating.average,
        distance: `${provider.distance_km} km`,
        image: provider.images?.find(img => img.isPrimary)?.url || provider.images?.[0]?.url
      }
    }));

    return res.status(200).json({
      success: true,
      data: {
        providers: providers,
        mapData: mapData,
        center: {
          lat: parseFloat(latitude),
          lng: parseFloat(longitude)
        },
        searchRadius: parseFloat(radius)
      }
    });
  } catch (error) {
    console.error("Get nearby providers error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get nearby providers",
      error: error.message
    });
  }
};

/**
 * Geocode an address to coordinates
 */
export const geocodeAddress = async (req, res) => {
  try {
    const { address } = req.query;

    if (!address) {
      return res.status(400).json({
        success: false,
        message: "Address is required"
      });
    }

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      // Fallback to a simple response if no API key
      return res.status(200).json({
        success: true,
        data: {
          coordinates: {
            lat: 40.7128,
            lng: -74.0060
          },
          formatted_address: address,
          components: {
            street: "",
            city: "",
            state: "",
            country: "",
            postalCode: ""
          }
        }
      });
    }

    // Use Google Maps Geocoding API
    const response = await googleMapsClient.geocode({
      params: {
        address: address,
        key: process.env.GOOGLE_MAPS_API_KEY
      }
    });

    if (response.data.results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Address not found"
      });
    }

    const result = response.data.results[0];
    const components = result.address_components;

    // Extract address components
    const getComponent = (types) => {
      const component = components.find(c => 
        types.some(type => c.types.includes(type))
      );
      return component?.long_name || "";
    };

    return res.status(200).json({
      success: true,
      data: {
        coordinates: {
          lat: result.geometry.location.lat,
          lng: result.geometry.location.lng
        },
        formatted_address: result.formatted_address,
        components: {
          street: `${getComponent(['street_number'])} ${getComponent(['route'])}`.trim(),
          city: getComponent(['locality', 'administrative_area_level_2']),
          state: getComponent(['administrative_area_level_1']),
          country: getComponent(['country']),
          postalCode: getComponent(['postal_code'])
        }
      }
    });
  } catch (error) {
    console.error("Geocoding error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to geocode address",
      error: error.message
    });
  }
};

/**
 * Get reverse geocoding (coordinates to address)
 */
export const reverseGeocode = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude are required"
      });
    }

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      // Fallback response
      return res.status(200).json({
        success: true,
        data: {
          formatted_address: "123 Main St, New York, NY 10001",
          components: {
            street: "123 Main St",
            city: "New York",
            state: "NY",
            country: "USA",
            postalCode: "10001"
          }
        }
      });
    }

    // Use Google Maps Reverse Geocoding API
    const response = await googleMapsClient.reverseGeocode({
      params: {
        latlng: `${latitude},${longitude}`,
        key: process.env.GOOGLE_MAPS_API_KEY
      }
    });

    if (response.data.results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Location not found"
      });
    }

    const result = response.data.results[0];
    const components = result.address_components;

    // Extract address components
    const getComponent = (types) => {
      const component = components.find(c => 
        types.some(type => c.types.includes(type))
      );
      return component?.long_name || "";
    };

    return res.status(200).json({
      success: true,
      data: {
        formatted_address: result.formatted_address,
        components: {
          street: `${getComponent(['street_number'])} ${getComponent(['route'])}`.trim(),
          city: getComponent(['locality', 'administrative_area_level_2']),
          state: getComponent(['administrative_area_level_1']),
          country: getComponent(['country']),
          postalCode: getComponent(['postal_code'])
        }
      }
    });
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reverse geocode",
      error: error.message
    });
  }
};

/**
 * Calculate delivery route and estimated time
 */
export const calculateDeliveryRoute = async (req, res) => {
  try {
    const {
      origin_lat,
      origin_lng,
      destination_lat,
      destination_lng
    } = req.query;

    if (!origin_lat || !origin_lng || !destination_lat || !destination_lng) {
      return res.status(400).json({
        success: false,
        message: "Origin and destination coordinates are required"
      });
    }

    // Calculate distance using geolib
    const distance = geolib.getDistance(
      { latitude: parseFloat(origin_lat), longitude: parseFloat(origin_lng) },
      { latitude: parseFloat(destination_lat), longitude: parseFloat(destination_lng) }
    );

    const distanceKm = distance / 1000;

    // Estimate delivery time (assuming average speed of 30 km/h in city)
    const estimatedMinutes = Math.ceil((distanceKm / 30) * 60);

    // If Google Maps API key is available, get actual route
    if (process.env.GOOGLE_MAPS_API_KEY) {
      try {
        const response = await googleMapsClient.directions({
          params: {
            origin: `${origin_lat},${origin_lng}`,
            destination: `${destination_lat},${destination_lng}`,
            mode: 'driving',
            key: process.env.GOOGLE_MAPS_API_KEY
          }
        });

        if (response.data.routes.length > 0) {
          const route = response.data.routes[0];
          const leg = route.legs[0];

          return res.status(200).json({
            success: true,
            data: {
              distance: {
                text: leg.distance.text,
                value: leg.distance.value / 1000 // Convert to km
              },
              duration: {
                text: leg.duration.text,
                value: Math.ceil(leg.duration.value / 60) // Convert to minutes
              },
              route: {
                start_address: leg.start_address,
                end_address: leg.end_address,
                steps: leg.steps.map(step => ({
                  instruction: step.html_instructions,
                  distance: step.distance.text,
                  duration: step.duration.text
                }))
              },
              polyline: route.overview_polyline.points
            }
          });
        }
      } catch (googleError) {
        console.error("Google Maps API error:", googleError);
        // Fall through to basic calculation
      }
    }

    // Basic calculation without Google Maps
    return res.status(200).json({
      success: true,
      data: {
        distance: {
          text: `${distanceKm.toFixed(2)} km`,
          value: distanceKm
        },
        duration: {
          text: `${estimatedMinutes} mins`,
          value: estimatedMinutes
        },
        route: {
          start_address: `${origin_lat}, ${origin_lng}`,
          end_address: `${destination_lat}, ${destination_lng}`,
          steps: []
        }
      }
    });
  } catch (error) {
    console.error("Calculate delivery route error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to calculate delivery route",
      error: error.message
    });
  }
};

/**
 * Get delivery zones for a provider
 */
export const getProviderDeliveryZone = async (req, res) => {
  try {
    const { providerId } = req.params;

    const provider = await FoodProvider.findById(providerId)
      .select('business_name location delivery_radius');

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    // Calculate zone boundary points (simplified circle)
    const center = {
      latitude: provider.location.coordinates[1],
      longitude: provider.location.coordinates[0]
    };

    // Generate circle points for map display
    const points = 32;
    const circlePoints = [];
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * 360;
      const point = geolib.computeDestinationPoint(
        center,
        provider.delivery_radius * 1000, // Convert km to meters
        angle
      );
      circlePoints.push({
        lat: point.latitude,
        lng: point.longitude
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        provider: {
          id: provider._id,
          name: provider.business_name,
          center: {
            lat: center.latitude,
            lng: center.longitude
          },
          address: provider.location.address.formatted
        },
        deliveryZone: {
          radius: provider.delivery_radius,
          boundary: circlePoints,
          center: {
            lat: center.latitude,
            lng: center.longitude
          }
        }
      }
    });
  } catch (error) {
    console.error("Get delivery zone error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get delivery zone",
      error: error.message
    });
  }
};

/**
 * Check if location is within delivery zones
 */
export const checkDeliveryAvailability = async (req, res) => {
  try {
    const { latitude, longitude, provider_ids } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Location coordinates are required"
      });
    }

    const userLocation = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude)
    };

    let query = { is_active: true };
    if (provider_ids && provider_ids.length > 0) {
      query._id = { $in: provider_ids };
    }

    const providers = await FoodProvider.find(query)
      .select('business_name location delivery_radius delivery_fee minimum_order');

    const availableProviders = [];
    const unavailableProviders = [];

    for (const provider of providers) {
      const providerLocation = {
        latitude: provider.location.coordinates[1],
        longitude: provider.location.coordinates[0]
      };

      const distance = geolib.getDistance(userLocation, providerLocation) / 1000; // Convert to km

      if (distance <= provider.delivery_radius) {
        availableProviders.push({
          id: provider._id,
          name: provider.business_name,
          distance: distance.toFixed(2),
          delivery_fee: provider.delivery_fee,
          minimum_order: provider.minimum_order
        });
      } else {
        unavailableProviders.push({
          id: provider._id,
          name: provider.business_name,
          distance: distance.toFixed(2),
          max_delivery_radius: provider.delivery_radius
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        location: {
          lat: userLocation.latitude,
          lng: userLocation.longitude
        },
        available: availableProviders,
        unavailable: unavailableProviders,
        total_checked: providers.length
      }
    });
  } catch (error) {
    console.error("Check delivery availability error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to check delivery availability",
      error: error.message
    });
  }
};

export default {
  getNearbyProviders,
  geocodeAddress,
  reverseGeocode,
  calculateDeliveryRoute,
  getProviderDeliveryZone,
  checkDeliveryAvailability
};