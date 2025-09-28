# Food Delivery API Documentation

## Overview
This document provides comprehensive documentation for the food delivery platform APIs including search, booking, payment, and map integration features.

## Base URL
```
http://localhost:8085/api/v1
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## 1. Food Provider Management

### Create Provider Profile
**POST** `/food/providers/profile`
- **Auth Required**: Yes (Food Provider role)
- **Request Body**:
```json
{
  "business_name": "Delicious Eats",
  "description": "Fresh and healthy meals",
  "cuisine_types": ["Italian", "American"],
  "location": {
    "type": "Point",
    "coordinates": [-74.0060, 40.7128],
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "postalCode": "10001",
      "formatted": "123 Main St, New York, NY 10001"
    }
  },
  "delivery_radius": 10,
  "operating_hours": [
    {
      "day": "Monday",
      "open": "09:00",
      "close": "22:00",
      "isClosed": false
    }
  ],
  "phone_number": "+1234567890",
  "email": "contact@deliciouseats.com",
  "features": ["delivery", "takeaway", "online-ordering"],
  "minimum_order": 20,
  "delivery_fee": 5,
  "preparation_time": 30
}
```

### Get Provider Profile
**GET** `/food/providers/profile`
- **Auth Required**: Yes

### Update Provider Profile
**PUT** `/food/providers/profile`
- **Auth Required**: Yes
- **Request Body**: Same as create, partial updates allowed

### Get Provider by ID (Public)
**GET** `/food/providers/public/:providerId`
- **Auth Required**: No

### Toggle Provider Status
**PATCH** `/food/providers/toggle-status`
- **Auth Required**: Yes

---

## 2. Universal Search

### Universal Provider Search
**GET** `/food/search/universal`
- **Auth Required**: No
- **Query Parameters**:
  - `query`: Text search query
  - `latitude`: User's latitude
  - `longitude`: User's longitude
  - `radius`: Search radius in km (default: 10)
  - `cuisine_types`: Array of cuisine types
  - `features`: Array of features (delivery, takeaway, etc.)
  - `min_rating`: Minimum rating filter
  - `max_delivery_fee`: Maximum delivery fee
  - `sort_by`: 'distance', 'rating', 'delivery_fee', 'popularity'
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 20)

**Example**:
```
GET /food/search/universal?query=pizza&latitude=40.7128&longitude=-74.0060&radius=5&min_rating=4
```

### Search Food Items
**GET** `/food/search/items`
- **Auth Required**: No
- **Query Parameters**:
  - `query`: Search term
  - `category`: Food category
  - `min_price`: Minimum price
  - `max_price`: Maximum price
  - `dietary_info`: Dietary restrictions
  - `provider_id`: Specific provider ID
  - `latitude`: User's latitude
  - `longitude`: User's longitude
  - `radius`: Search radius
  - `page`: Page number
  - `limit`: Items per page

### Search by Date/Time
**GET** `/food/search/by-datetime`
- **Auth Required**: No
- **Query Parameters**:
  - `date`: YYYY-MM-DD format
  - `time`: HH:MM format
  - `latitude`: Optional location
  - `longitude`: Optional location
  - `radius`: Search radius

### Get Search Suggestions
**GET** `/food/search/suggestions`
- **Auth Required**: No
- **Query Parameters**:
  - `query`: Search term (min 2 characters)
  - `type`: 'all', 'providers', 'items', or 'cuisines'

---

## 3. Booking Management

### Create Booking
**POST** `/food/bookings/create`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "provider_id": "provider_object_id",
  "items": [
    {
      "item_id": "food_item_id",
      "name": "Pizza Margherita",
      "quantity": 2,
      "special_instructions": "Extra cheese"
    }
  ],
  "delivery_location": {
    "type": "Point",
    "coordinates": [-74.0060, 40.7128],
    "address": {
      "street": "456 Park Ave",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "postalCode": "10002",
      "formatted": "456 Park Ave, New York, NY 10002"
    }
  },
  "delivery_type": "delivery",
  "scheduled_time": "2024-01-15T18:30:00Z",
  "customer_notes": "Please ring doorbell",
  "tip_amount": 5
}
```

### Get Booking Details
**GET** `/food/bookings/:bookingId`
- **Auth Required**: Yes

### Update Booking Status
**PATCH** `/food/bookings/:bookingId/status`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "status": "confirmed",
  "note": "Order confirmed and being prepared"
}
```
- **Valid Statuses**: 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'

### Get Customer Bookings
**GET** `/food/bookings/customer/list`
- **Auth Required**: Yes
- **Query Parameters**:
  - `status`: Filter by status
  - `page`: Page number
  - `limit`: Items per page

### Get Provider Bookings
**GET** `/food/bookings/provider/list`
- **Auth Required**: Yes (Provider role)
- **Query Parameters**:
  - `status`: Filter by status
  - `date`: Filter by date (YYYY-MM-DD)
  - `page`: Page number
  - `limit`: Items per page

### Add Booking Review
**POST** `/food/bookings/:bookingId/review`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "food_quality": 5,
  "delivery_service": 4,
  "overall": 4.5,
  "review": "Great food and timely delivery!"
}
```

### Get Booking Analytics (Provider)
**GET** `/food/bookings/provider/analytics`
- **Auth Required**: Yes (Provider role)
- **Query Parameters**:
  - `start_date`: Start date for analytics
  - `end_date`: End date for analytics

---

## 4. Payment Processing (Stripe)

### Create Payment Intent
**POST** `/payments/create-intent`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "amount": 50.00,
  "currency": "usd",
  "booking_id": "booking_object_id",
  "provider_id": "provider_object_id",
  "metadata": {
    "order_type": "food_delivery"
  }
}
```

### Confirm Payment
**POST** `/payments/confirm`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "payment_intent_id": "pi_1234567890",
  "booking_id": "booking_object_id"
}
```

### Process Refund
**POST** `/payments/refund`
- **Auth Required**: Yes
- **Request Body**:
```json
{
  "booking_id": "booking_object_id",
  "amount": 45.00,
  "reason": "requested_by_customer"
}
```

### Get Payment History
**GET** `/payments/history`
- **Auth Required**: Yes
- **Query Parameters**:
  - `role`: 'customer' or 'provider'
  - `page`: Page number
  - `limit`: Items per page

### Create Connected Account (Provider)
**POST** `/payments/connected-account/create`
- **Auth Required**: Yes (Provider role)

### Get Stripe Dashboard Link (Provider)
**GET** `/payments/connected-account/dashboard`
- **Auth Required**: Yes (Provider role)

### Stripe Webhook
**POST** `/payments/webhook`
- **Auth Required**: No (uses Stripe signature verification)
- **Headers**: `stripe-signature`

---

## 5. Map Integration

### Get Nearby Providers
**GET** `/map/nearby-providers`
- **Auth Required**: No
- **Query Parameters**:
  - `latitude`: Required
  - `longitude`: Required
  - `radius`: Search radius in km (default: 10)
  - `limit`: Max number of results (default: 20)

### Geocode Address
**GET** `/map/geocode`
- **Auth Required**: No
- **Query Parameters**:
  - `address`: Address string to geocode

### Reverse Geocode
**GET** `/map/reverse-geocode`
- **Auth Required**: No
- **Query Parameters**:
  - `latitude`: Required
  - `longitude`: Required

### Calculate Delivery Route
**GET** `/map/delivery-route`
- **Auth Required**: No
- **Query Parameters**:
  - `origin_lat`: Origin latitude
  - `origin_lng`: Origin longitude
  - `destination_lat`: Destination latitude
  - `destination_lng`: Destination longitude

### Get Provider Delivery Zone
**GET** `/map/provider/:providerId/delivery-zone`
- **Auth Required**: No

### Check Delivery Availability
**POST** `/map/check-delivery`
- **Auth Required**: No
- **Request Body**:
```json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "provider_ids": ["provider_id_1", "provider_id_2"]
}
```

---

## Error Responses

All endpoints return errors in the following format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (in development)"
}
```

### Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

---

## Rate Limiting

The API implements rate limiting on authentication endpoints:
- **Limit**: 60 requests per 15 minutes per IP
- **Applies to**: All `/api/v1/auth/*` endpoints

---

## Pagination

Most list endpoints support pagination with the following parameters:
- `page`: Page number (starts from 1)
- `limit`: Number of items per page (default: 20, max: 100)

Response format:
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "current_page": 1,
      "total_pages": 5,
      "total_items": 95,
      "items_per_page": 20
    }
  }
}
```

---

## Environment Variables

Required environment variables for full functionality:

```env
# Database
MONGO_URL=mongodb://localhost:27017/tourvana

# Server
PORT=8085
NODE_ENV=development

# Security
JWT_SECRET=your_jwt_secret_key

# Stripe (Required for payments)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Google Maps (Optional for enhanced map features)
GOOGLE_MAPS_API_KEY=your_api_key

# Frontend
FRONTEND_URL=http://localhost:3000
```

---

## Testing the APIs

### Example: Complete Booking Flow

1. **Search for providers**:
```bash
curl -X GET "http://localhost:8085/api/v1/food/search/universal?latitude=40.7128&longitude=-74.0060&radius=5"
```

2. **Create a booking**:
```bash
curl -X POST "http://localhost:8085/api/v1/food/bookings/create" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "provider_id": "...",
    "items": [...],
    "delivery_location": {...},
    "scheduled_time": "2024-01-15T18:30:00Z"
  }'
```

3. **Process payment**:
```bash
curl -X POST "http://localhost:8085/api/v1/payments/confirm" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "payment_intent_id": "pi_...",
    "booking_id": "..."
  }'
```

4. **Track booking status**:
```bash
curl -X GET "http://localhost:8085/api/v1/food/bookings/<booking_id>" \
  -H "Authorization: Bearer <token>"
```

---

## Support

For issues or questions about the API, please contact the development team or refer to the main project documentation.