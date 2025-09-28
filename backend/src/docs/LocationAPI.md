# Location & Google Maps API Documentation

## Overview

The Tourvana platform integrates with Google Maps API to provide comprehensive location services including geocoding, place search, directions, and distance calculations. Every user can set their location, and all bookings/orders can include location data for better service delivery.

## Base URL
```
Production: https://api.tourvana.com/api/v1/location
Development: http://localhost:8085/api/v1/location
```

## Authentication

Some endpoints require JWT authentication (marked as **[Auth Required]**):
```
Authorization: Bearer <jwt-token>
```

---

## Location Endpoints

### 1. Geocode Address

Convert an address to geographic coordinates.

**Endpoint:** `POST /geocode`

**Request Body:**
```json
{
  "address": "Galle Face Green, Colombo, Sri Lanka"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "formatted_address": "Galle Face Green, Colombo 00300, Sri Lanka",
    "latitude": 6.9255,
    "longitude": 79.8445,
    "place_id": "ChIJx5XLrFe4VToRgFLfHE_5GZI",
    "location_type": "GEOMETRIC_CENTER",
    "viewport": {
      "northeast": {
        "lat": 6.9268489,
        "lng": 79.8458489
      },
      "southwest": {
        "lat": 6.9241509,
        "lng": 79.8431509
      }
    },
    "components": [
      {
        "long_name": "Galle Face Green",
        "short_name": "Galle Face Green",
        "types": ["establishment", "point_of_interest"]
      }
    ]
  }
}
```

### 2. Reverse Geocode

Convert coordinates to a human-readable address.

**Endpoint:** `POST /reverse-geocode`

**Request Body:**
```json
{
  "latitude": 6.9271,
  "longitude": 79.8612
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "formatted_address": "Colombo, Sri Lanka",
    "place_id": "ChIJA3B6D9NZ4joRjYPTMk0uCzI",
    "components": [
      {
        "long_name": "Colombo",
        "short_name": "Colombo",
        "types": ["locality", "political"]
      }
    ],
    "plus_code": {
      "compound_code": "WVG6+QF Colombo, Sri Lanka",
      "global_code": "6JRXWVG6+QF"
    }
  }
}
```

### 3. Search Nearby Places

Search for places near a location.

**Endpoint:** `GET /search/nearby`

**Query Parameters:**
- `latitude`: Latitude coordinate (required)
- `longitude`: Longitude coordinate (required)
- `radius`: Search radius in meters (optional, default: 50000)
- `type`: Place type (optional, e.g., restaurant, hotel)
- `keyword`: Search keyword (optional)

**Example Request:**
```
GET /search/nearby?latitude=6.9271&longitude=79.8612&radius=5000&type=restaurant&keyword=seafood
```

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "place_id": "ChIJx5XLrFe4VToRgFLfHE_5GZI",
      "name": "Ministry of Crab",
      "vicinity": "Old Dutch Hospital, Colombo",
      "location": {
        "lat": 6.9341,
        "lng": 79.8426
      },
      "rating": 4.5,
      "user_ratings_total": 2834,
      "types": ["restaurant", "food", "establishment"],
      "price_level": 4,
      "opening_hours": {
        "open_now": true
      },
      "photos": [
        {
          "height": 1080,
          "width": 1920,
          "photo_reference": "photo_reference_string"
        }
      ],
      "business_status": "OPERATIONAL"
    }
  ]
}
```

### 4. Search Tourist Attractions

Find tourist attractions near a location.

**Endpoint:** `GET /search/tourist-attractions`

**Query Parameters:**
- `latitude`: Latitude coordinate (required)
- `longitude`: Longitude coordinate (required)
- `radius`: Search radius in meters (optional)

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "place_id": "ChIJnXiWrGO4VToR4EV5S8R2JQo",
      "name": "Gangaramaya Temple",
      "vicinity": "61 Sri Jinarathana Road, Colombo",
      "location": {
        "lat": 6.9163,
        "lng": 79.8563
      },
      "rating": 4.3,
      "user_ratings_total": 5421,
      "types": ["tourist_attraction", "place_of_worship", "point_of_interest"],
      "photos": [...],
      "business_status": "OPERATIONAL"
    }
  ]
}
```

### 5. Search Food Places

Find restaurants and food establishments.

**Endpoint:** `GET /search/food-places`

**Query Parameters:**
- `latitude`: Latitude coordinate (required)
- `longitude`: Longitude coordinate (required)
- `radius`: Search radius in meters (optional)
- `cuisine`: Cuisine type keyword (optional)

**Example Request:**
```
GET /search/food-places?latitude=6.9271&longitude=79.8612&radius=3000&cuisine=italian
```

### 6. Search Accommodation

Find hotels and lodging options.

**Endpoint:** `GET /search/accommodation`

**Query Parameters:**
- `latitude`: Latitude coordinate (required)
- `longitude`: Longitude coordinate (required)
- `radius`: Search radius in meters (optional)

### 7. Get Place Details

Get detailed information about a specific place.

**Endpoint:** `GET /place/:place_id`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "name": "Cinnamon Grand Colombo",
    "formatted_address": "77 Galle Road, Colombo 00300, Sri Lanka",
    "geometry": {
      "location": {
        "lat": 6.9177,
        "lng": 79.8489
      }
    },
    "formatted_phone_number": "+94 11 243 7437",
    "international_phone_number": "+94 11 243 7437",
    "website": "https://www.cinnamonhotels.com",
    "opening_hours": {
      "open_now": true,
      "periods": [...],
      "weekday_text": [
        "Monday: Open 24 hours",
        "Tuesday: Open 24 hours",
        ...
      ]
    },
    "rating": 4.4,
    "reviews": [...],
    "photos": [...],
    "types": ["lodging", "restaurant", "spa"],
    "price_level": 3,
    "url": "https://maps.google.com/?cid=..."
  }
}
```

### 8. Calculate Distance

Calculate distance between multiple origins and destinations.

**Endpoint:** `POST /distance`

**Request Body:**
```json
{
  "origins": ["Colombo Fort, Sri Lanka", "6.9271,79.8612"],
  "destinations": ["Galle, Sri Lanka", "Kandy, Sri Lanka"],
  "mode": "driving"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "origin": "Colombo Fort, Colombo, Sri Lanka",
      "elements": [
        {
          "destination": "Galle, Sri Lanka",
          "distance": {
            "text": "119 km",
            "value": 119482
          },
          "duration": {
            "text": "2 hours 15 mins",
            "value": 8100
          },
          "status": "OK"
        },
        {
          "destination": "Kandy, Sri Lanka",
          "distance": {
            "text": "116 km",
            "value": 115612
          },
          "duration": {
            "text": "3 hours 5 mins",
            "value": 11100
          },
          "status": "OK"
        }
      ]
    }
  ]
}
```

### 9. Get Directions

Get turn-by-turn directions between locations.

**Endpoint:** `POST /directions`

**Request Body:**
```json
{
  "origin": "Colombo Fort, Sri Lanka",
  "destination": "Galle Face Green, Colombo",
  "mode": "driving",
  "waypoints": ["Independence Square, Colombo"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "summary": "Galle Rd",
      "legs": [
        {
          "distance": {
            "text": "3.2 km",
            "value": 3200
          },
          "duration": {
            "text": "10 mins",
            "value": 600
          },
          "start_address": "Colombo Fort, Colombo, Sri Lanka",
          "end_address": "Independence Square, Colombo, Sri Lanka",
          "steps": [
            {
              "distance": {
                "text": "500 m",
                "value": 500
              },
              "duration": {
                "text": "2 mins",
                "value": 120
              },
              "instruction": "Head south on Lotus Rd",
              "travel_mode": "DRIVING",
              "start_location": {
                "lat": 6.9341,
                "lng": 79.8426
              },
              "end_location": {
                "lat": 6.9291,
                "lng": 79.8426
              }
            }
          ]
        }
      ],
      "overview_polyline": {
        "points": "encoded_polyline_string"
      },
      "bounds": {
        "northeast": {
          "lat": 6.9341,
          "lng": 79.8612
        },
        "southwest": {
          "lat": 6.9163,
          "lng": 79.8426
        }
      }
    }
  ]
}
```

### 10. Place Autocomplete

Get place predictions based on user input.

**Endpoint:** `GET /autocomplete`

**Query Parameters:**
- `input`: Search input text (required)
- `session_token`: Session token for billing (optional)

**Example Request:**
```
GET /autocomplete?input=Sigiriya
```

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "place_id": "ChIJnXOPpUM-5DoRXuhKpsRKHpI",
      "description": "Sigiriya, Sri Lanka",
      "main_text": "Sigiriya",
      "secondary_text": "Sri Lanka",
      "types": ["locality", "political"]
    }
  ]
}
```

### 11. Update User Location **[Auth Required]**

Update the authenticated user's location.

**Endpoint:** `PUT /user/update`

**Request Body:**
```json
{
  "address": "123 Main Street, Colombo",
  "city": "Colombo",
  "country": "Sri Lanka",
  "latitude": 6.9271,
  "longitude": 79.8612,
  "place_id": "ChIJA3B6D9NZ4joRjYPTMk0uCzI"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Location updated successfully",
  "data": {
    "address": "123 Main Street, Colombo",
    "city": "Colombo",
    "country": "Sri Lanka",
    "coordinates": {
      "latitude": 6.9271,
      "longitude": 79.8612
    },
    "place_id": "ChIJA3B6D9NZ4joRjYPTMk0uCzI",
    "formatted_address": "123 Main Street, Colombo 00100, Sri Lanka",
    "timezone": "Asia/Colombo"
  }
}
```

### 12. Get Nearby Users **[Auth Required]**

Find users near a location (useful for service providers).

**Endpoint:** `GET /users/nearby`

**Query Parameters:**
- `latitude`: Latitude coordinate (required)
- `longitude`: Longitude coordinate (required)
- `radius`: Search radius in km (optional, default: 50)
- `role`: Filter by user role (optional)

**Example Request:**
```
GET /users/nearby?latitude=6.9271&longitude=79.8612&radius=10&role=tour_guide
```

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Guide",
      "email": "john@tourguide.com",
      "primary_role": "tour_guide",
      "location": {
        "city": "Colombo",
        "coordinates": {
          "latitude": 6.9255,
          "longitude": 79.8445
        }
      },
      "distance": 2.3
    }
  ]
}
```

### 13. Track Delivery Location **[Auth Required]**

Update delivery location for food orders.

**Endpoint:** `POST /delivery/track`

**Request Body:**
```json
{
  "order_id": "507f1f77bcf86cd799439020",
  "latitude": 6.9271,
  "longitude": 79.8612
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Delivery location updated",
  "data": {
    "coordinates": {
      "latitude": 6.9271,
      "longitude": 79.8612
    },
    "formatted_address": "Colombo, Sri Lanka"
  }
}
```

### 14. Validate Delivery Address **[Auth Required]**

Check if a delivery address is within the provider's delivery radius.

**Endpoint:** `POST /delivery/validate`

**Request Body:**
```json
{
  "provider_id": "507f1f77bcf86cd799439015",
  "delivery_address": "Galle Face Green, Colombo"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "within_delivery_radius": true,
    "distance": 5.2,
    "max_radius": 20,
    "delivery_location": {
      "formatted_address": "Galle Face Green, Colombo 00300, Sri Lanka",
      "latitude": 6.9255,
      "longitude": 79.8445,
      "place_id": "ChIJx5XLrFe4VToRgFLfHE_5GZI"
    }
  }
}
```

### 15. Get Popular Locations

Get the most popular tourist destinations based on bookings.

**Endpoint:** `GET /popular`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "place_id": "ChIJnXOPpUM-5DoRXuhKpsRKHpI",
      "booking_count": 156,
      "location": {
        "address": "Sigiriya",
        "coordinates": {
          "latitude": 7.9570,
          "longitude": 80.7603
        },
        "formatted_address": "Sigiriya, Sri Lanka"
      }
    }
  ]
}
```

---

## Location Data in Bookings

### Food Order with Location

When creating a food order, include delivery location:

```json
{
  "provider_id": "507f1f77bcf86cd799439015",
  "items": [...],
  "delivery_address": "123 Main Street, Colombo",
  "delivery_location": {
    "coordinates": {
      "latitude": 6.9271,
      "longitude": 79.8612
    },
    "place_id": "ChIJA3B6D9NZ4joRjYPTMk0uCzI",
    "delivery_instructions": "Ring the doorbell twice"
  },
  "payment_method": "card"
}
```

### Tour Guide Booking with Locations

When booking a tour guide, include pickup and destination:

```json
{
  "guide_id": "507f1f77bcf86cd799439016",
  "booking_date": "2024-01-15",
  "pickup_location": {
    "address": "Cinnamon Grand Hotel, Colombo",
    "coordinates": {
      "latitude": 6.9177,
      "longitude": 79.8489
    }
  },
  "destination_location": {
    "address": "Sigiriya Rock Fortress",
    "coordinates": {
      "latitude": 7.9570,
      "longitude": 80.7603
    }
  },
  "number_of_guests": 4
}
```

### Event Booking with Location

When booking an event, location is included:

```json
{
  "event_id": "507f1f77bcf86cd799439017",
  "number_of_tickets": 2,
  "event_location": {
    "venue_name": "Nelum Pokuna Theatre",
    "address": "Nelum Pokuna Mawatha, Colombo",
    "coordinates": {
      "latitude": 6.9108,
      "longitude": 79.8653
    }
  },
  "user_location": {
    "address": "My Hotel, Colombo",
    "coordinates": {
      "latitude": 6.9271,
      "longitude": 79.8612
    }
  }
}
```

---

## Error Handling

| Error Code | Description |
|------------|-------------|
| `INVALID_COORDINATES` | Latitude or longitude values are invalid |
| `GEOCODING_FAILED` | Failed to geocode the provided address |
| `PLACE_NOT_FOUND` | The requested place ID was not found |
| `API_KEY_MISSING` | Google Maps API key is not configured |
| `QUOTA_EXCEEDED` | Google Maps API quota exceeded |
| `INVALID_RADIUS` | Search radius is invalid or too large |

---

## Best Practices

1. **Cache Results**: Cache geocoding results to reduce API calls
2. **Validate Coordinates**: Always validate coordinates before using them
3. **Use Session Tokens**: Use session tokens for autocomplete to optimize billing
4. **Batch Requests**: Batch distance/direction requests when possible
5. **Error Handling**: Always handle cases where location services fail

---

## Rate Limits

Google Maps API has the following limits:
- Geocoding: 50 requests per second
- Places: 50 requests per second
- Directions: 50 requests per second
- Distance Matrix: 100 elements per request

---

## Integration Examples

### JavaScript Example

```javascript
// Update user location
async function updateUserLocation() {
  const position = await getCurrentPosition();
  
  const response = await fetch('/api/v1/location/user/update', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude
    })
  });
  
  const result = await response.json();
  console.log('Location updated:', result.data);
}

// Search nearby restaurants
async function findNearbyRestaurants(lat, lng) {
  const response = await fetch(
    `/api/v1/location/search/food-places?latitude=${lat}&longitude=${lng}&radius=5000`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
  
  const result = await response.json();
  return result.data;
}
```

### React Hook Example

```javascript
import { useState, useEffect } from 'react';

function useNearbyAttractions(latitude, longitude, radius = 10000) {
  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    if (latitude && longitude) {
      setLoading(true);
      fetch(`/api/v1/location/search/tourist-attractions?latitude=${latitude}&longitude=${longitude}&radius=${radius}`)
        .then(res => res.json())
        .then(data => {
          setAttractions(data.data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [latitude, longitude, radius]);
  
  return { attractions, loading };
}
```

---

## Support

For location services support:
- Email: support@tourvana.com
- Documentation: https://docs.tourvana.com/location
- Google Maps Console: https://console.cloud.google.com/google/maps-apis