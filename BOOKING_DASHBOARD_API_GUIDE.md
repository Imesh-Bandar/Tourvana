# Booking Dashboard API Guide

## Overview

This guide provides comprehensive documentation for the booking dashboard system that manages all booking types across the platform. The system supports four main booking collections with unified management and action capabilities.

## Booking Collections

### 1. Tour Guide Bookings (`touriguidebooking`)
- **Model**: `TourGuideBooking`
- **Collection Name**: `touriguidebookings`
- **Statuses**: `pending`, `confirmed`, `rejected`, `in_progress`, `completed`, `cancelled`
- **Provider Field**: `tour_guide_id`

### 2. Food Menu Bookings (`foodmenubooking`)
- **Model**: `FoodMenuBooking`
- **Collection Name**: `foodmenubookings`
- **Statuses**: `pending`, `accepted`, `confirmed`, `rejected`, `preparing`, `ready`, `delivered`, `completed`, `cancelled`
- **Provider Field**: `provider_id`

### 3. Food Package Bookings (`foodpackagesbooking`)
- **Model**: `FoodPackageBooking`
- **Collection Name**: `foodpackagebookings`
- **Statuses**: `pending`, `accepted`, `confirmed`, `rejected`, `preparing`, `ready`, `delivered`, `completed`, `cancelled`
- **Provider Field**: `provider_id`

### 4. Event Ticket Bookings (`eventticketbooking`)
- **Model**: `EventTicketBooking`
- **Collection Name**: `eventticketbookings`
- **Statuses**: `pending`, `accepted`, `confirmed`, `rejected`, `checked_in`, `completed`, `cancelled`, `no_show`
- **Provider Field**: `event_manager_id`

## API Endpoints

### Dashboard Endpoints

#### Get Tourist Dashboard
```http
GET /api/v1/unified-bookings/tourist/dashboard
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "data": {
    "recent_bookings": [
      {
        "_id": "booking_id",
        "booking_type": "tour_guide|food_menu|food_package|event_ticket",
        "booking_number": "TG1234567890123",
        "status": "pending",
        "total_amount": 150.00,
        "provider_name": "Provider Name",
        "provider_image": "image_url",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "statistics": {
      "tour_guide": {
        "total": 5,
        "pending": 1,
        "confirmed": 2,
        "completed": 2,
        "total_spent": 750.00
      },
      "food_menu": { /* similar structure */ },
      "food_package": { /* similar structure */ },
      "event_ticket": { /* similar structure */ }
    },
    "overall_stats": {
      "total_bookings": 20,
      "total_spent": 2500.00,
      "pending_bookings": 3,
      "confirmed_bookings": 8,
      "completed_bookings": 9
    }
  }
}
```

#### Get Provider Dashboard
```http
GET /api/v1/unified-bookings/provider/dashboard
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "data": {
    "recent_bookings": [
      {
        "_id": "booking_id",
        "booking_type": "tour_guide|food_menu|food_package|event_ticket",
        "booking_number": "TG1234567890123",
        "status": "pending",
        "total_amount": 150.00,
        "tourist_name": "Tourist Name",
        "tourist_email": "tourist@example.com",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "statistics": {
      "total": 25,
      "pending": 5,
      "accepted": 3,
      "confirmed": 8,
      "rejected": 2,
      "completed": 7,
      "cancelled": 0,
      "total_revenue": 3750.00
    },
    "provider_role": "tour_guide|food_provider|event_manager"
  }
}
```

### Booking List Endpoints

#### Get All Tourist Bookings
```http
GET /api/v1/unified-bookings/tourist/all
```

**Query Parameters:**
- `status` (optional): Filter by status
- `booking_type` (optional): Filter by booking type
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `sort_by` (optional): Sort field (default: createdAt)

#### Get All Provider Bookings
```http
GET /api/v1/unified-bookings/provider/all
```

**Query Parameters:** Same as tourist bookings

### Booking Action Endpoints

#### Handle Booking Actions
```http
PUT /api/v1/booking-actions/:bookingType/:bookingId/:action
```

**Path Parameters:**
- `bookingType`: `tour_guide`, `food_menu`, `food_package`, `event_ticket`
- `bookingId`: The booking ID
- `action`: `accept`, `reject`, `confirm`, `cancel`, `checkin`

**Request Body (varies by action):**

**Accept Action:**
```json
{
  "response_message": "Thank you for choosing us!",
  "estimated_time": "30 minutes"
}
```

**Reject Action:**
```json
{
  "response_message": "Sorry, we cannot accommodate this booking because..."
}
```

**Confirm Action:**
```json
{
  "response_message": "Your booking has been confirmed!"
}
```

**Cancel Action:**
```json
{
  "cancellation_reason": "Unable to attend due to emergency"
}
```

**Check-in Action (Event Tickets Only):**
```json
{
  "confirmation_code": "EC123456789"
}
```

#### Update Booking Status
```http
PUT /api/v1/booking-actions/:bookingType/:bookingId/status
```

**Path Parameters:**
- `bookingType`: `food_menu`, `food_package` (only food bookings support status updates)
- `bookingId`: The booking ID

**Request Body:**
```json
{
  "status": "preparing|ready|delivered|completed"
}
```

## Frontend Integration

### Using the BookingDashboard Component

```jsx
import BookingDashboard from './components/BookingDashboard';

function App() {
  return (
    <div>
      <BookingDashboard />
    </div>
  );
}
```

### Component Props and Features

#### BookingDashboard
- Automatically detects user role (tourist vs provider)
- Shows appropriate statistics and actions
- Handles pagination and filtering
- Manages booking actions through modals

#### BookingCard
- Displays individual booking information
- Shows available actions based on status and user role
- Handles action confirmations through modals

#### BookingActionModal
- Provides forms for different booking actions
- Validates input based on action type
- Shows loading states during API calls

### Available Actions by Role

#### Tourist Actions:
- **Cancel**: Available for bookings in `pending`, `accepted`, `confirmed` status

#### Provider Actions:
- **Accept**: Available for `pending` bookings
- **Reject**: Available for `pending` bookings  
- **Confirm**: Available for `accepted` bookings
- **Cancel**: Available for `pending`, `accepted`, `confirmed` bookings
- **Check-in**: Available for `confirmed` event ticket bookings
- **Update Status**: Available for food bookings (`preparing`, `ready`, `delivered`, `completed`)

## Status Flow

### Tour Guide Bookings
```
pending → confirmed → in_progress → completed
       ↘ rejected
       ↘ cancelled
```

### Food Bookings (Menu & Package)
```
pending → accepted → confirmed → preparing → ready → delivered → completed
       ↘ rejected                    ↘ cancelled
```

### Event Ticket Bookings
```
pending → accepted → confirmed → checked_in → completed
       ↘ rejected              ↘ no_show
       ↘ cancelled
```

## Error Handling

All endpoints return standardized error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Bad Request (invalid data)
- `401`: Unauthorized (invalid/missing token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found (booking/resource not found)
- `500`: Internal Server Error

## Authentication

All endpoints require authentication via Bearer token:

```javascript
const response = await fetch('/api/v1/unified-bookings/tourist/dashboard', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});
```

## Database Indexes

Each booking collection has optimized indexes for performance:

- `tourist_id`: For tourist queries
- `provider_id`/`tour_guide_id`/`event_manager_id`: For provider queries  
- `booking_number`: For unique booking identification
- `status`: For status-based filtering
- `createdAt`: For chronological sorting
- `booking_date`/`start_date`/`event_date`: For date-based queries

## Email Notifications

The system automatically sends email notifications for:
- New booking requests
- Booking acceptances
- Booking rejections  
- Booking confirmations
- Booking cancellations
- Status updates

## Best Practices

1. **Always validate user permissions** before allowing actions
2. **Use transactions** for operations that affect multiple collections
3. **Implement proper error handling** with user-friendly messages
4. **Cache frequently accessed data** like user roles and booking statistics
5. **Use pagination** for large result sets
6. **Validate booking status transitions** before allowing actions
7. **Send appropriate notifications** for all booking state changes

## Testing

Use the test server to verify API functionality:

```bash
cd backend
node test-booking-dashboard.js
```

Test endpoint: `http://localhost:8086/test`

## Support

For issues or questions about the booking dashboard system:
1. Check the API response for error details
2. Verify authentication tokens are valid
3. Ensure user has appropriate permissions
4. Check booking status allows the requested action
5. Verify all required fields are provided in requests