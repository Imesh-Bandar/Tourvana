# New API Endpoints Documentation

## Overview
This document describes the new API endpoints added for map integration, bookings, payment processing, and universal search functionality.

## Environment Variables Required
Add these to your `.env` file:
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Payment Endpoints

### 1. Create Payment Intent
**POST** `/api/v1/payments/create-intent`

Creates a Stripe payment intent for food booking.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "booking_id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "amount": 25.99,
  "currency": "usd"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "client_secret": "pi_1234567890_secret_...",
    "payment_id": "64f1a2b3c4d5e6f7g8h9i0j2"
  }
}
```

### 2. Confirm Payment
**POST** `/api/v1/payments/confirm`

Confirms a successful payment and updates booking status.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "payment_intent_id": "pi_1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment confirmed successfully",
  "data": {
    "_id": "64f1a2b3c4d5e6f7g8h9i0j2",
    "status": "succeeded",
    "amount": 25.99
  }
}
```

### 3. Process Refund
**POST** `/api/v1/payments/refund`

Processes a refund for a booking.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "payment_id": "64f1a2b3c4d5e6f7g8h9i0j2",
  "amount": 25.99,
  "reason": "Customer requested refund"
}
```

### 4. Get Payment History
**GET** `/api/v1/payments/history?page=1&limit=10`

Retrieves user's payment history.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

## Food Booking Endpoints

### 1. Create Food Booking
**POST** `/api/v1/food-bookings/create`

Creates a new food booking.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "provider_id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "food_items": [
    {
      "item_id": "64f1a2b3c4d5e6f7g8h9i0j3",
      "quantity": 2
    }
  ],
  "delivery_address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postal_code": "10001",
    "coordinates": {
      "latitude": 40.7128,
      "longitude": -74.0060
    }
  },
  "delivery_instructions": "Leave at front door",
  "preferred_delivery_time": "2024-01-15T18:00:00Z",
  "special_requests": "Extra spicy"
}
```

### 2. Get User's Food Bookings
**GET** `/api/v1/food-bookings/user?page=1&limit=10&status=pending`

Retrieves user's food bookings.

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page
- `status` (optional): Filter by status

### 3. Get Provider's Food Bookings
**GET** `/api/v1/food-bookings/provider?page=1&limit=10&status=confirmed`

Retrieves provider's food bookings.

**Headers:**
```
Authorization: Bearer <token> (Food Provider)
```

### 4. Update Booking Status
**PUT** `/api/v1/food-bookings/:booking_id/status`

Updates booking status (Provider only).

**Headers:**
```
Authorization: Bearer <token> (Food Provider)
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "preparing",
  "estimated_delivery_time": "2024-01-15T19:00:00Z"
}
```

### 5. Cancel Booking
**PUT** `/api/v1/food-bookings/:booking_id/cancel`

Cancels a booking.

**Request Body:**
```json
{
  "cancellation_reason": "Change of plans"
}
```

### 6. Add Rating and Review
**POST** `/api/v1/food-bookings/:booking_id/review`

Adds rating and review for delivered order.

**Request Body:**
```json
{
  "rating": 5,
  "review": "Excellent food and service!"
}
```

## Search Endpoints

### 1. Search Food Providers by Location
**GET** `/api/v1/search/food-providers/location?latitude=40.7128&longitude=-74.0060&radius=10&cuisine_type=italian`

Searches for food providers near a location.

**Query Parameters:**
- `latitude` (required): User's latitude
- `longitude` (required): User's longitude
- `radius` (optional): Search radius in km (default: 10)
- `cuisine_type` (optional): Filter by cuisine type
- `min_rating` (optional): Minimum rating filter
- `is_open` (optional): Filter by open status
- `page` (optional): Page number
- `limit` (optional): Items per page

### 2. Search Food Items by Location
**GET** `/api/v1/search/food-items/location?latitude=40.7128&longitude=-74.0060&radius=10&category=pizza&search_term=pepperoni`

Searches for food items near a location.

**Query Parameters:**
- `latitude` (required): User's latitude
- `longitude` (required): User's longitude
- `radius` (optional): Search radius in km
- `cuisine_type` (optional): Filter by cuisine type
- `category` (optional): Filter by food category
- `min_price` (optional): Minimum price filter
- `max_price` (optional): Maximum price filter
- `search_term` (optional): Search in name, description, ingredients
- `page` (optional): Page number
- `limit` (optional): Items per page

### 3. Get Nearby Providers with Menu
**GET** `/api/v1/search/nearby-providers?latitude=40.7128&longitude=-74.0060&radius=5&cuisine_type=chinese`

Gets nearby food providers with their menu items.

### 4. Universal Search
**GET** `/api/v1/search/universal?query=pizza&latitude=40.7128&longitude=-74.0060&radius=50&category=all`

Searches across all providers and services.

**Query Parameters:**
- `query` (required): Search term
- `latitude` (optional): User's latitude
- `longitude` (optional): User's longitude
- `radius` (optional): Search radius in km (default: 50)
- `category` (optional): Search category (all, food, events, hotels, tour_guides)
- `page` (optional): Page number
- `limit` (optional): Items per page

### 5. Get Search Suggestions
**GET** `/api/v1/search/suggestions?query=piz&limit=10`

Gets search suggestions based on partial query.

## Map Integration Features

### Location Data Structure
All providers now include location data:

```json
{
  "location": {
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postal_code": "10001",
    "coordinates": {
      "latitude": 40.7128,
      "longitude": -74.0060
    }
  },
  "service_radius": 10
}
```

### Distance Calculation
All location-based searches return results with distance information:

```json
{
  "distance": 2.5,
  "provider": {
    "name": "Pizza Palace",
    "location": { ... }
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Status Codes

- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error

## Authentication

Most endpoints require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Rate Limiting

Payment endpoints have rate limiting applied to prevent abuse.

## Testing

Use the following test Stripe keys for development:
- Test Secret Key: `sk_test_...`
- Test Publishable Key: `pk_test_...`

## Notes

1. All monetary amounts are in the smallest currency unit (cents for USD)
2. Coordinates use decimal degrees format
3. Distances are calculated in kilometers
4. All timestamps are in ISO 8601 format
5. Pagination starts from page 1