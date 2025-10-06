# New Booking System API Documentation

This document describes the new booking collections and their API endpoints.

## Overview

We have created specialized booking collections for different service types:

1. **FoodMenuBooking** - For individual food menu item bookings
2. **FoodPackageBooking** - For food package bookings (catering, bulk orders)
3. **EventTicketBooking** - For event ticket bookings
4. **UnifiedBooking** - Aggregated view of all bookings for tourists

## Booking Status Flow

All booking types support the following status transitions:

```
pending → accepted → confirmed → [preparing → ready → delivered] → completed
   ↓          ↓          ↓
rejected   cancelled  cancelled
```

### Status Definitions:

- **pending**: Initial state, waiting for provider/manager response
- **accepted**: Provider/manager has accepted the booking request
- **confirmed**: Booking is confirmed (usually after payment)
- **rejected**: Provider/manager has rejected the booking
- **preparing**: Order/service is being prepared (food bookings)
- **ready**: Order is ready for pickup/delivery (food bookings)
- **delivered**: Order has been delivered (food bookings)
- **checked_in**: Attendee has checked in (event bookings)
- **completed**: Service/event is completed
- **cancelled**: Booking has been cancelled by either party
- **no_show**: Customer didn't show up (event bookings)

## API Endpoints

### 1. Food Menu Bookings

Base URL: `/api/v1/food-menu-bookings`

#### Create Food Menu Booking
```
POST /api/v1/food-menu-bookings
Authorization: Bearer <tourist_token>

Body:
{
  "provider_id": "provider_user_id",
  "items": [
    {
      "menu_item_id": "menu_item_id",
      "quantity": 2,
      "special_instructions": "Extra spicy"
    }
  ],
  "booking_date": "2025-10-15",
  "delivery_time": "18:00",
  "service_type": "delivery",
  "delivery_address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "special_requests": "Please ring doorbell",
  "dietary_restrictions": ["vegetarian"],
  "allergies": ["nuts"],
  "delivery_fee": 5.00,
  "tax": 2.50,
  "discount": 0
}
```

#### Get Tourist's Food Menu Bookings
```
GET /api/v1/food-menu-bookings/tourist?status=pending&page=1&limit=10
Authorization: Bearer <tourist_token>
```

#### Get Provider's Food Menu Bookings
```
GET /api/v1/food-menu-bookings/provider?status=all&page=1&limit=10
Authorization: Bearer <provider_token>
```

#### Get Booking Details
```
GET /api/v1/food-menu-bookings/:bookingId
Authorization: Bearer <token>
```

#### Accept Booking (Provider)
```
PUT /api/v1/food-menu-bookings/:bookingId/accept
Authorization: Bearer <provider_token>

Body:
{
  "provider_response": "Order accepted. Will be ready by 6 PM",
  "estimated_preparation_time": "45 minutes"
}
```

#### Confirm Booking (Provider)
```
PUT /api/v1/food-menu-bookings/:bookingId/confirm
Authorization: Bearer <provider_token>

Body:
{
  "provider_response": "Order confirmed and in preparation"
}
```

#### Reject Booking (Provider)
```
PUT /api/v1/food-menu-bookings/:bookingId/reject
Authorization: Bearer <provider_token>

Body:
{
  "provider_response": "Sorry, we are fully booked at that time"
}
```

#### Update Booking Status (Provider)
```
PUT /api/v1/food-menu-bookings/:bookingId/status
Authorization: Bearer <provider_token>

Body:
{
  "status": "preparing"  // or "ready", "delivered", "completed"
}
```

#### Cancel Booking
```
PUT /api/v1/food-menu-bookings/:bookingId/cancel
Authorization: Bearer <token>

Body:
{
  "cancellation_reason": "Change of plans"
}
```

---

### 2. Food Package Bookings

Base URL: `/api/v1/food-package-bookings`

#### Create Food Package Booking
```
POST /api/v1/food-package-bookings
Authorization: Bearer <tourist_token>

Body:
{
  "provider_id": "provider_user_id",
  "package_id": "package_id",
  "number_of_packages": 2,
  "booking_date": "2025-10-20",
  "delivery_time": "14:00",
  "service_type": "catering",
  "event_type": "birthday",
  "event_date": "2025-10-20",
  "guest_count": 50,
  "delivery_address": {
    "street": "456 Party Ave",
    "city": "Los Angeles",
    "state": "CA",
    "zipCode": "90001",
    "country": "USA"
  },
  "contact_name": "Jane Smith",
  "contact_email": "jane@example.com",
  "contact_phone": "+1987654321",
  "special_requests": "Set up buffet tables",
  "customization_requests": "Add extra desserts",
  "dietary_restrictions": ["gluten-free"],
  "allergies": ["shellfish"],
  "delivery_fee": 20.00,
  "service_charge": 50.00,
  "tax": 15.00,
  "discount": 10.00
}
```

#### Other Endpoints
Same structure as Food Menu Bookings:
- `GET /tourist` - Get tourist's bookings
- `GET /provider` - Get provider's bookings
- `GET /:bookingId` - Get booking details
- `PUT /:bookingId/accept` - Accept booking
- `PUT /:bookingId/confirm` - Confirm booking
- `PUT /:bookingId/reject` - Reject booking
- `PUT /:bookingId/status` - Update status
- `PUT /:bookingId/cancel` - Cancel booking

---

### 3. Event Ticket Bookings

Base URL: `/api/v1/event-ticket-bookings`

#### Create Event Ticket Booking
```
POST /api/v1/event-ticket-bookings
Authorization: Bearer <tourist_token>

Body:
{
  "event_id": "event_id",
  "number_of_tickets": 3,
  "ticket_type": "vip",
  "attendees": [
    {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "age": 30,
      "dietary_requirements": ["vegetarian"],
      "special_requirements": "Wheelchair accessible"
    },
    {
      "name": "Jane Doe",
      "email": "jane@example.com",
      "age": 28
    },
    {
      "name": "Jim Doe",
      "email": "jim@example.com",
      "age": 25
    }
  ],
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "special_requests": "Prefer front row seats",
  "dietary_requirements": ["vegetarian"],
  "accessibility_needs": ["wheelchair"],
  "service_fee": 5.00,
  "tax": 10.00,
  "discount": 0
}
```

#### Get Tourist's Event Ticket Bookings
```
GET /api/v1/event-ticket-bookings/tourist?status=confirmed&page=1&limit=10
Authorization: Bearer <tourist_token>
```

#### Get Event Manager's Ticket Bookings
```
GET /api/v1/event-ticket-bookings/event-manager?event_id=event_id&status=all&page=1&limit=10
Authorization: Bearer <event_manager_token>
```

#### Get Booking Details
```
GET /api/v1/event-ticket-bookings/:bookingId
Authorization: Bearer <token>
```

#### Accept Booking (Event Manager)
```
PUT /api/v1/event-ticket-bookings/:bookingId/accept
Authorization: Bearer <event_manager_token>

Body:
{
  "manager_response": "Tickets reserved for you!"
}
```

#### Confirm Booking (Event Manager)
```
PUT /api/v1/event-ticket-bookings/:bookingId/confirm
Authorization: Bearer <event_manager_token>

Body:
{
  "manager_response": "Payment received. Tickets confirmed!"
}
```

#### Reject Booking (Event Manager)
```
PUT /api/v1/event-ticket-bookings/:bookingId/reject
Authorization: Bearer <event_manager_token>

Body:
{
  "manager_response": "Sorry, event is sold out"
}
```

#### Check-in Attendee (Event Manager)
```
PUT /api/v1/event-ticket-bookings/:bookingId/checkin
Authorization: Bearer <event_manager_token>

Body:
{
  "confirmation_code": "EC123ABC"  // Optional
}
```

#### Cancel Booking
```
PUT /api/v1/event-ticket-bookings/:bookingId/cancel
Authorization: Bearer <token>

Body:
{
  "cancellation_reason": "Unable to attend"
}
```

---

### 4. Unified Bookings (All Bookings for Tourist)

Base URL: `/api/v1/unified-bookings`

#### Get All Tourist Bookings
```
GET /api/v1/unified-bookings/tourist/all?status=all&booking_type=all&page=1&limit=20&sort_by=createdAt
Authorization: Bearer <tourist_token>

Query Parameters:
- status: pending|accepted|confirmed|rejected|cancelled|completed|all (default: all)
- booking_type: tour_guide|food_menu|food_package|event_ticket|food|event|all (default: all)
- page: Page number (default: 1)
- limit: Items per page (default: 20, max: 100)
- sort_by: createdAt|booking_date|total_amount (default: createdAt)

Response:
{
  "success": true,
  "data": {
    "bookings": [
      {
        "_id": "booking_id",
        "booking_type": "food_menu",
        "booking_model": "FoodMenuBooking",
        "booking_number": "FMB1234567890",
        "status": "confirmed",
        "total_amount": 50.00,
        ... (other booking fields)
      },
      {
        "_id": "booking_id",
        "booking_type": "event_ticket",
        "booking_model": "EventTicketBooking",
        ... (other booking fields)
      }
    ],
    "statistics": {
      "total": 15,
      "by_type": {
        "tour_guide": 3,
        "food_menu": 5,
        "food_package": 2,
        "event_ticket": 4,
        "food": 1,
        "event": 0
      },
      "by_status": {
        "pending": 2,
        "accepted": 1,
        "confirmed": 8,
        "rejected": 1,
        "cancelled": 1,
        "completed": 2,
        "other": 0
      }
    },
    "pagination": {
      "currentPage": 1,
      "totalPages": 1,
      "totalCount": 15,
      "pageSize": 20
    }
  }
}
```

#### Get Tourist Booking Statistics
```
GET /api/v1/unified-bookings/tourist/statistics?start_date=2025-01-01&end_date=2025-12-31
Authorization: Bearer <tourist_token>

Query Parameters:
- start_date: Start date filter (YYYY-MM-DD)
- end_date: End date filter (YYYY-MM-DD)

Response:
{
  "success": true,
  "data": {
    "statistics": {
      "tour_guide": {
        "total": 3,
        "by_status": {
          "pending": 1,
          "confirmed": 2
        },
        "total_spent": 450.00
      },
      "food_menu": {
        "total": 5,
        "by_status": {
          "confirmed": 3,
          "completed": 2
        },
        "total_spent": 250.00
      },
      ... (other booking types)
    },
    "overall": {
      "total_bookings": 15,
      "total_spent": 1250.00,
      "by_type": {
        "tour_guide": 3,
        "food_menu": 5,
        "food_package": 2,
        "event_ticket": 4,
        "food": 1,
        "event": 0
      }
    }
  }
}
```

#### Get All Provider Bookings
```
GET /api/v1/unified-bookings/provider/all?status=pending&page=1&limit=20
Authorization: Bearer <provider_token>

Note: This endpoint automatically filters by the provider's role
(tour_guide, food_provider, or event_manager)
```

---

## Testing Checklist

### Food Menu Bookings
- [ ] Create booking with valid data
- [ ] Create booking with invalid menu items
- [ ] Create booking with unavailable items
- [ ] Tourist can view their bookings
- [ ] Provider can view their bookings
- [ ] Provider can accept booking
- [ ] Provider can reject booking
- [ ] Provider can confirm booking
- [ ] Provider can update status (preparing, ready, delivered, completed)
- [ ] Tourist can cancel pending/accepted/confirmed bookings
- [ ] Provider can cancel bookings
- [ ] Cannot cancel completed bookings

### Food Package Bookings
- [ ] Create booking with valid package
- [ ] Create booking with invalid package
- [ ] Create booking with unavailable package
- [ ] Tourist can view their bookings
- [ ] Provider can view their bookings
- [ ] Provider can accept booking
- [ ] Provider can reject booking
- [ ] Provider can confirm booking
- [ ] Provider can update status
- [ ] Cancellation with proper charges calculation
- [ ] Cannot cancel after preparation started

### Event Ticket Bookings
- [ ] Create booking with available capacity
- [ ] Create booking when event is sold out
- [ ] Create booking after registration deadline
- [ ] Tourist can view their bookings
- [ ] Event manager can view all bookings
- [ ] Event manager can filter by event_id
- [ ] Event manager can accept booking
- [ ] Event manager can reject booking (reduces event count)
- [ ] Event manager can confirm booking
- [ ] Event manager can check-in attendees
- [ ] Tourist can cancel with proper refund calculation
- [ ] Cannot cancel after check-in

### Unified Bookings
- [ ] Get all bookings for tourist
- [ ] Filter by status
- [ ] Filter by booking_type
- [ ] Pagination works correctly
- [ ] Statistics show correct counts
- [ ] Statistics show correct amounts
- [ ] Date filtering works
- [ ] Provider endpoint filters by role

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error message here",
  "error": "Detailed error (only in development mode)"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (no/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Database Collections

The following new collections are created in MongoDB:

1. `foodmenubookings` - Food menu item bookings
2. `foodpackagebookings` - Food package bookings
3. `eventticketbookings` - Event ticket bookings

Existing collections remain unchanged:
- `tourguidebookings` (already exists)
- `foodbookings` (already exists)
- `eventbookings` (already exists)

## Notes

1. All bookings have email notifications sent to relevant parties
2. All timestamps are in UTC
3. All amounts are in the system's default currency
4. Booking numbers are auto-generated and unique
5. Event ticket bookings also generate unique confirmation codes
6. Cancellation charges are calculated based on time until booking date
7. All endpoints require authentication via JWT token
