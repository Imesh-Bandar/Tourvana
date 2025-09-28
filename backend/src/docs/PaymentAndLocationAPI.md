# Payment Gateway and Google Maps API Documentation

## Overview
This document describes the Payment Gateway (Stripe) and Google Maps integration APIs for the Tourvana backend system.

## Table of Contents
1. [Payment Gateway API](#payment-gateway-api)
2. [Google Maps API](#google-maps-api)
3. [Environment Variables](#environment-variables)
4. [Error Handling](#error-handling)
5. [Webhooks](#webhooks)

---

## Payment Gateway API

### Base URL
```
/api/v1/payments
```

### Authentication
All payment endpoints require JWT authentication via the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### 1. Create Payment Intent
**POST** `/create-intent`

Creates a new payment intent for processing payments.

**Request Body:**
```json
{
  "amount": 100.50,
  "currency": "usd",
  "description": "Event booking payment",
  "metadata": {
    "booking_id": "64a1b2c3d4e5f6789012345",
    "event_booking_id": "64a1b2c3d4e5f6789012346"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment intent created successfully",
  "data": {
    "client_secret": "pi_xxx_secret_xxx",
    "payment_id": "64a1b2c3d4e5f6789012347",
    "amount": 100.50,
    "currency": "usd"
  }
}
```

#### 2. Confirm Payment
**POST** `/confirm`

Confirms a payment after client-side processing.

**Request Body:**
```json
{
  "payment_intent_id": "pi_xxx"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment status updated",
  "data": {
    "payment_id": "64a1b2c3d4e5f6789012347",
    "status": "succeeded",
    "amount": 100.50
  }
}
```

#### 3. Get Payment History
**GET** `/history?page=1&limit=10&status=succeeded`

Retrieves user's payment history with pagination.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by payment status

**Response:**
```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "_id": "64a1b2c3d4e5f6789012347",
        "amount": 100.50,
        "currency": "usd",
        "status": "succeeded",
        "description": "Event booking payment",
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 5,
      "total": 50
    }
  }
}
```

#### 4. Process Refund
**POST** `/refund`

Processes a refund for a successful payment.

**Request Body:**
```json
{
  "payment_id": "64a1b2c3d4e5f6789012347",
  "amount": 50.25,
  "reason": "Customer requested partial refund"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Refund processed successfully",
  "data": {
    "refund_id": "re_xxx",
    "amount": 50.25,
    "status": "succeeded"
  }
}
```

#### 5. Webhook Endpoint
**POST** `/webhook`

Handles Stripe webhook events (no authentication required).

---

## Google Maps API

### Base URL
```
/api/v1/locations
```

### Authentication
All location endpoints require JWT authentication via the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### 1. Update User Location
**PUT** `/update`

Updates the current user's location information.

**Request Body:**
```json
{
  "latitude": 6.9271,
  "longitude": 79.8612,
  "address": "Colombo, Sri Lanka",
  "is_public": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Location updated successfully",
  "data": {
    "location": {
      "coordinates": {
        "latitude": 6.9271,
        "longitude": 79.8612
      },
      "address": {
        "formatted_address": "Colombo, Sri Lanka"
      },
      "is_location_public": true,
      "last_location_update": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### 2. Get User Location
**GET** `/current`

Retrieves the current user's location information.

**Response:**
```json
{
  "success": true,
  "data": {
    "location": {
      "coordinates": {
        "latitude": 6.9271,
        "longitude": 79.8612
      },
      "address": {
        "formatted_address": "Colombo, Sri Lanka"
      },
      "is_location_public": true,
      "last_location_update": "2024-01-15T10:30:00Z"
    },
    "user": {
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

#### 3. Get Nearby Users
**GET** `/nearby-users?latitude=6.9271&longitude=79.8612&radius=10000&limit=20`

Finds other users within a specified radius.

**Query Parameters:**
- `latitude` (optional): Search center latitude
- `longitude` (optional): Search center longitude
- `radius` (optional): Search radius in meters (default: 10000)
- `limit` (optional): Maximum number of results (default: 20)

**Response:**
```json
{
  "success": true,
  "data": {
    "nearby_users": [
      {
        "_id": "64a1b2c3d4e5f6789012348",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "primary_role": "tourist",
        "location": {
          "coordinates": {
            "latitude": 6.9281,
            "longitude": 79.8622
          }
        }
      }
    ],
    "search_center": {
      "latitude": 6.9271,
      "longitude": 79.8612
    },
    "radius": 10000
  }
}
```

#### 4. Search Places
**GET** `/search-places?query=restaurants&location=6.9271,79.8612&radius=5000&type=restaurant`

Searches for places using Google Places API.

**Query Parameters:**
- `query` (required): Search query
- `location` (optional): Search center as "lat,lng"
- `radius` (optional): Search radius in meters (default: 5000)
- `type` (optional): Place type filter

**Response:**
```json
{
  "success": true,
  "data": {
    "places": [
      {
        "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
        "name": "Restaurant Name",
        "formatted_address": "123 Main St, Colombo, Sri Lanka",
        "geometry": {
          "location": {
            "lat": 6.9271,
            "lng": 79.8612
          }
        },
        "rating": 4.5,
        "price_level": 2,
        "types": ["restaurant", "food", "establishment"]
      }
    ],
    "search_query": "restaurants",
    "search_location": {
      "lat": 6.9271,
      "lng": 79.8612
    },
    "radius": 5000
  }
}
```

#### 5. Get Place Details
**GET** `/place-details/{place_id}?fields=name,formatted_address,geometry,rating,reviews`

Retrieves detailed information about a specific place.

**Path Parameters:**
- `place_id`: Google Places place ID

**Query Parameters:**
- `fields` (optional): Comma-separated list of fields to return

**Response:**
```json
{
  "success": true,
  "data": {
    "place": {
      "place_id": "ChIJN1t_tDeuEmsRUsoyG83frY4",
      "name": "Restaurant Name",
      "formatted_address": "123 Main St, Colombo, Sri Lanka",
      "geometry": {
        "location": {
          "lat": 6.9271,
          "lng": 79.8612
        }
      },
      "rating": 4.5,
      "reviews": [
        {
          "author_name": "John Doe",
          "rating": 5,
          "text": "Great food and service!"
        }
      ]
    }
  }
}
```

#### 6. Get Directions
**GET** `/directions?origin=6.9271,79.8612&destination=6.9281,79.8622&mode=driving`

Gets directions between two points.

**Query Parameters:**
- `origin` (required): Starting point as "lat,lng" or address
- `destination` (required): End point as "lat,lng" or address
- `mode` (optional): Travel mode (driving, walking, bicycling, transit)

**Response:**
```json
{
  "success": true,
  "data": {
    "distance": {
      "text": "1.2 km",
      "value": 1200
    },
    "duration": {
      "text": "5 mins",
      "value": 300
    },
    "start_address": "123 Main St, Colombo, Sri Lanka",
    "end_address": "456 Oak Ave, Colombo, Sri Lanka",
    "steps": [
      {
        "instruction": "Head north on Main St",
        "distance": {
          "text": "0.5 km",
          "value": 500
        },
        "duration": {
          "text": "2 mins",
          "value": 120
        }
      }
    ],
    "overview_polyline": "encoded_polyline_string"
  }
}
```

---

## Environment Variables

Add the following environment variables to your `.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Google Maps Configuration
GOOGLE_MAPS_API_KEY=AIzaSyBxxx

# Payment Configuration
PAYMENT_CURRENCY=usd
PAYMENT_SUCCESS_URL=http://localhost:3000/payment/success
PAYMENT_CANCEL_URL=http://localhost:3000/payment/cancel

# Default Location (Colombo, Sri Lanka)
DEFAULT_LATITUDE=6.9271
DEFAULT_LONGITUDE=79.8612
DEFAULT_SEARCH_RADIUS=10000
```

---

## Error Handling

All API endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error

---

## Webhooks

The payment system uses Stripe webhooks to handle asynchronous events:

### Webhook Events Handled:
- `payment_intent.succeeded`: Updates payment status and related bookings
- `payment_intent.payment_failed`: Marks payment as failed

### Webhook Endpoint:
```
POST /api/v1/payments/webhook
```

### Webhook Security:
- Uses Stripe signature verification
- Requires `STRIPE_WEBHOOK_SECRET` environment variable
- Processes raw request body for signature verification

---

## Integration Examples

### Frontend Integration (React/JavaScript)

#### Payment Integration:
```javascript
// Create payment intent
const createPayment = async (amount, metadata) => {
  const response = await fetch('/api/v1/payments/create-intent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ amount, metadata })
  });
  return response.json();
};

// Confirm payment with Stripe
const confirmPayment = async (paymentIntentId) => {
  const response = await fetch('/api/v1/payments/confirm', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ payment_intent_id: paymentIntentId })
  });
  return response.json();
};
```

#### Location Integration:
```javascript
// Update user location
const updateLocation = async (latitude, longitude, address) => {
  const response = await fetch('/api/v1/locations/update', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ latitude, longitude, address, is_public: true })
  });
  return response.json();
};

// Search nearby places
const searchPlaces = async (query, location) => {
  const params = new URLSearchParams({ query });
  if (location) params.append('location', `${location.lat},${location.lng}`);
  
  const response = await fetch(`/api/v1/locations/search-places?${params}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return response.json();
};
```

---

## Testing

### Payment Testing:
Use Stripe test cards:
- Success: `4242424242424242`
- Decline: `4000000000000002`
- Requires authentication: `4000002500003155`

### Location Testing:
Use coordinates for Colombo, Sri Lanka:
- Latitude: `6.9271`
- Longitude: `79.8612`

---

## Support

For technical support or questions about these APIs, please contact the development team or refer to the main project documentation.