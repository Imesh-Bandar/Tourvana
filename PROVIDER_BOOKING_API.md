# Provider Booking System API Documentation

## Overview
This document describes the Provider Booking System API endpoints for managing bookings between tourists and service providers (tour guides, food providers, event managers, and hotel managers).

## Base URL
```
http://localhost:8085/api/v1
```

## Authentication
All endpoints require authentication via JWT token. Include the token in the Authorization header:
```
Authorization: Bearer <your_token>
```

---

## Provider Booking Endpoints

### 1. Create a Booking
**POST** `/provider-bookings`

Create a new booking request from a tourist to a provider.

**Request Body:**
```json
{
  "provider_id": "string",
  "provider_type": "tour_guide | food_provider | event_manager | hotel_manager",
  "booking_date": "2024-01-15",
  "start_time": "10:00",
  "end_time": "14:00",
  "number_of_people": 4,
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "location": "Central Park",
  "special_requests": "Need wheelchair access",
  "estimated_price": 100,
  "service_details": {
    // Provider-specific fields
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "_id": "booking_id",
    "status": "pending",
    "booking_reference": "BK12345678",
    ...
  }
}
```

---

### 2. Get Tourist Bookings
**GET** `/provider-bookings/tourist/my-bookings`

Get all bookings for the logged-in tourist.

**Query Parameters:**
- `status` (optional): Filter by booking status (pending, approved, rejected, cancelled, completed)
- `provider_type` (optional): Filter by provider type
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "booking_id",
      "provider_id": { ... },
      "status": "pending",
      "booking_date": "2024-01-15",
      ...
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalCount": 50,
    "pageSize": 10
  }
}
```

---

### 3. Get Provider Bookings
**GET** `/provider-bookings/provider/my-bookings`

Get all bookings received by the logged-in provider.

**Query Parameters:**
- `status` (optional): Filter by booking status
- `page` (optional): Page number
- `limit` (optional): Items per page

**Response:** Same format as tourist bookings

---

### 4. Get Booking by ID
**GET** `/provider-bookings/:id`

Get details of a specific booking.

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "booking_id",
    "tourist_id": { ... },
    "provider_id": { ... },
    "status": "pending",
    ...
  }
}
```

---

### 5. Approve Booking (Provider Only)
**PUT** `/provider-bookings/:id/approve`

Approve a pending booking request.

**Request Body:**
```json
{
  "provider_response": "Looking forward to serving you!",
  "final_price": 120
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking approved successfully",
  "data": { ... }
}
```

---

### 6. Reject Booking (Provider Only)
**PUT** `/provider-bookings/:id/reject`

Reject a pending booking request.

**Request Body:**
```json
{
  "provider_response": "Sorry, not available on that date."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking rejected successfully",
  "data": { ... }
}
```

---

### 7. Cancel Booking (Tourist Only)
**DELETE** `/provider-bookings/:id/cancel`

Cancel a pending or approved booking.

**Response:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": { ... }
}
```

---

### 8. Get Provider Booking Statistics
**GET** `/provider-bookings/provider/stats`

Get booking statistics for the logged-in provider.

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 100,
    "pending": 15,
    "approved": 60,
    "rejected": 10,
    "cancelled": 5,
    "completed": 10
  }
}
```

---

## Notification Endpoints

### 1. Get User Notifications
**GET** `/notifications`

Get all notifications for the logged-in user.

**Query Parameters:**
- `is_read` (optional): Filter by read status (true/false)
- `page` (optional): Page number
- `limit` (optional): Items per page (default: 20)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "notification_id",
      "type": "booking_request",
      "title": "New Booking Request",
      "message": "You have received a new booking request...",
      "is_read": false,
      "createdAt": "2024-01-10T10:00:00Z"
    }
  ],
  "unreadCount": 5,
  "pagination": { ... }
}
```

---

### 2. Mark Notification as Read
**PUT** `/notifications/:id/read`

Mark a specific notification as read.

**Response:**
```json
{
  "success": true,
  "message": "Notification marked as read",
  "data": { ... }
}
```

---

### 3. Mark All Notifications as Read
**PUT** `/notifications/read-all`

Mark all notifications as read for the logged-in user.

**Response:**
```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

---

### 4. Delete Notification
**DELETE** `/notifications/:id`

Delete a specific notification.

**Response:**
```json
{
  "success": true,
  "message": "Notification deleted successfully"
}
```

---

### 5. Get Unread Count
**GET** `/notifications/unread-count`

Get the count of unread notifications.

**Response:**
```json
{
  "success": true,
  "count": 5
}
```

---

## Service Details by Provider Type

### Tour Guide
```json
{
  "tour_type": "City Tour",
  "tour_location": "Historical District",
  "languages_required": ["English", "Spanish"]
}
```

### Food Provider
```json
{
  "meal_type": "lunch",
  "cuisine_preference": ["Italian", "Mediterranean"],
  "dietary_restrictions": ["Vegetarian", "Gluten-free"],
  "delivery_address": "123 Main St, City"
}
```

### Event Manager
```json
{
  "event_type": "Wedding",
  "event_venue": "Grand Hotel Ballroom",
  "event_theme": "Modern Elegant",
  "expected_guests": 150
}
```

### Hotel Manager
```json
{
  "room_type": "deluxe",
  "check_in_date": "2024-01-20",
  "check_out_date": "2024-01-25",
  "number_of_rooms": 2,
  "room_preferences": ["Non-smoking", "Ocean view"]
}
```

---

## Booking Status Flow

1. **pending** - Initial status when tourist creates booking
2. **approved** - Provider accepts the booking
3. **rejected** - Provider declines the booking
4. **cancelled** - Tourist cancels the booking
5. **completed** - Booking is completed (can be manually set)

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid request data"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Unauthorized to access this resource"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error details"
}
```

---

## Frontend Routes

### Public Routes
- `/providers` - Provider listing page with filters
- `/providers/:id` - Provider details page

### Protected Routes (Tourist)
- `/booking/create` - Create booking page
- `/tourist/dashboard` - Tourist dashboard with bookings

### Protected Routes (Providers)
- `/tour_guide/dashboard` - Tour guide dashboard with bookings
- `/food_provider/dashboard` - Food provider dashboard with orders
- `/event_manager/dashboard` - Event manager dashboard with bookings
- `/hotel_manager/dashboard` - Hotel manager dashboard with bookings

---

## Features Implemented

### Tourist Features
- Browse providers by category
- Search and filter providers by location and ratings
- View provider details
- Create booking requests
- View all bookings
- Cancel bookings
- Receive notifications about booking status

### Provider Features
- View incoming booking requests
- Approve/reject bookings with custom responses
- Set final pricing
- View booking statistics
- Manage bookings with status filters
- Receive notifications for new bookings

### Notification System
- Real-time notifications for booking events
- Unread notification count
- Mark notifications as read
- Delete notifications

---

## Testing the API

### Example: Create a Booking
```bash
curl -X POST http://localhost:8085/api/v1/provider-bookings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider_id": "60d5ec49f1b2c8b1f8e4e1a1",
    "provider_type": "tour_guide",
    "booking_date": "2024-01-15",
    "number_of_people": 4,
    "contact_name": "John Doe",
    "contact_email": "john@example.com",
    "contact_phone": "+1234567890"
  }'
```

### Example: Approve a Booking
```bash
curl -X PUT http://localhost:8085/api/v1/provider-bookings/BOOKING_ID/approve \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider_response": "Confirmed! Looking forward to the tour.",
    "final_price": 120
  }'
```