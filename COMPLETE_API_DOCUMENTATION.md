# 📚 Complete API Documentation - Tourvana Booking System

## 🔗 Base URL
```
Development: http://localhost:8085/api/v1
Production: https://your-domain.com/api/v1
```

## 🔐 Authentication
All endpoints (except auth endpoints) require JWT authentication.

**Header:**
```
Authorization: Bearer <your_jwt_token>
```

---

## 📊 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Components Layer                       │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐           │  │
│  │  │  Tourist   │ │  Provider  │ │   Admin    │           │  │
│  │  │ Dashboard  │ │ Dashboard  │ │ Dashboard  │           │  │
│  │  └────────────┘ └────────────┘ └────────────┘           │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     Services Layer                        │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │             api.js (API Service)                   │  │  │
│  │  │  • foodBookingAPI                                  │  │  │
│  │  │  • eventBookingAPI                                 │  │  │
│  │  │  • hotelBookingAPI                                 │  │  │
│  │  │  • tourGuideBookingAPI                             │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Context Layer                          │  │
│  │            AuthContext (User State)                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                               ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND (Node.js/Express)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Middleware Layer                       │  │
│  │  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌──────────────┐  │  │
│  │  │  CORS   │ │  Helmet  │ │  Auth   │ │ Rate Limiter │  │  │
│  │  └─────────┘ └──────────┘ └─────────┘ └──────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     Routes Layer                          │  │
│  │  • /auth                  • /food/bookings               │  │
│  │  • /bookings              • /events/bookings             │  │
│  │  • /hotels/bookings       • /tours/bookings              │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Controllers Layer                       │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐           │  │
│  │  │   Food     │ │   Event    │ │   Hotel    │           │  │
│  │  │ Controller │ │ Controller │ │ Controller │           │  │
│  │  └────────────┘ └────────────┘ └────────────┘           │  │
│  │  ┌────────────┐ ┌────────────┐                          │  │
│  │  │    Tour    │ │    Auth    │                          │  │
│  │  │ Controller │ │ Controller │                          │  │
│  │  └────────────┘ └────────────┘                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     Models Layer                          │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐           │  │
│  │  │   Food     │ │   Event    │ │   Hotel    │           │  │
│  │  │  Booking   │ │  Booking   │ │  Booking   │           │  │
│  │  └────────────┘ └────────────┘ └────────────┘           │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐           │  │
│  │  │    Tour    │ │    Trip    │ │    User    │           │  │
│  │  │  Booking   │ │  Package   │ │   Model    │           │  │
│  │  └────────────┘ └────────────┘ └────────────┘           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                               ↕ MongoDB
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE (MongoDB)                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │  users   │ │   food   │ │  events  │ │  hotels  │          │
│  │          │ │ bookings │ │ bookings │ │ bookings │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│  ┌──────────┐ ┌──────────┐                                     │
│  │   tour   │ │   trip   │                                     │
│  │ bookings │ │ packages │                                     │
│  └──────────┘ └──────────┘                                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Booking Flow Diagram

```
┌──────────┐
│ TOURIST  │
└────┬─────┘
     │
     │ 1. Browse Providers/Items
     ↓
┌─────────────────┐
│ Provider/Item   │
│ Details Page    │
└────┬────────────┘
     │
     │ 2. Click "Book Now"
     ↓
┌─────────────────┐
│ Booking Form    │
│ (Fill Details)  │
└────┬────────────┘
     │
     │ 3. POST /bookings
     ↓
┌─────────────────┐
│   BACKEND       │
│ Create Booking  │
│ Status: pending │
└────┬────────────┘
     │
     │ 4. Send Email Notification
     ↓
┌──────────┐
│ PROVIDER │
└────┬─────┘
     │
     │ 5. View in Dashboard
     ↓
┌─────────────────┐
│ Accept/Reject   │
│ Decision        │
└────┬────────────┘
     │
     ├─→ Accept → Status: confirmed
     │
     └─→ Reject → Status: rejected
         │
         │ 6. Send Email to Tourist
         ↓
┌──────────┐
│ TOURIST  │
│ Notified │
└────┬─────┘
     │
     │ 7. Service Delivered
     ↓
┌─────────────────┐
│ Status Update   │
│ completed       │
└────┬────────────┘
     │
     │ 8. Add Review
     ↓
┌─────────────────┐
│ Review Saved    │
│ Rating Updated  │
└─────────────────┘
```

---

## 📖 API Endpoints Reference

### 🔐 Authentication Endpoints

#### 1. Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "tourist",
  "contact_number": "+1234567890"
}

Response (201):
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "64a1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "primary_role": "tourist"
  }
}
```

#### 2. Login
```http
POST /api/v1/auth/login
Content-Type: application/json

Body:
{
  "email": "john@example.com",
  "password": "password123"
}

Response (200):
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "64a1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "primary_role": "tourist"
  }
}
```

#### 3. Get Current User
```http
GET /api/v1/auth/me
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "user": {
      "_id": "64a1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com",
      "primary_role": "tourist"
    }
  }
}
```

---

### 🍔 Food Booking Endpoints

#### 1. Create Food Booking
```http
POST /api/v1/food/bookings
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "provider_id": "64a1234567890abcdef12345",
  "items": [
    {
      "menu_item_id": "64a9876543210fedcba09876",
      "quantity": 2,
      "special_instructions": "Extra spicy"
    }
  ],
  "booking_date": "2025-10-05",
  "delivery_time": "19:00",
  "service_type": "delivery",
  "delivery_address": {
    "full_address": "123 Main St, City, State 12345"
  },
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "dietary_restrictions": ["vegetarian"],
  "delivery_fee": 5.00,
  "tax": 3.50
}

Response (201):
{
  "success": true,
  "message": "Food booking created successfully",
  "data": {
    "booking": {
      "_id": "64a1234567890abcdef12345",
      "order_number": "FO1728123456780001",
      "tourist_id": {...},
      "provider_id": {...},
      "items": [...],
      "total_amount": 58.50,
      "status": "pending",
      "createdAt": "2025-10-01T10:00:00.000Z"
    }
  }
}
```

#### 2. Get Tourist Food Bookings
```http
GET /api/v1/food/bookings/tourist?status=all&page=1&limit=10
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "bookings": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalCount": 25,
      "pageSize": 10
    }
  }
}
```

#### 3. Get Provider Food Bookings
```http
GET /api/v1/food/bookings/provider?status=pending
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "bookings": [...],
    "pagination": {...}
  }
}
```

#### 4. Update Food Booking Status
```http
PUT /api/v1/food/bookings/:bookingId/status
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "status": "confirmed",
  "provider_response": "Order confirmed!",
  "estimated_preparation_time": 30
}

Response (200):
{
  "success": true,
  "message": "Booking status updated successfully",
  "data": {
    "booking": {...}
  }
}
```

#### 5. Cancel Food Booking
```http
PUT /api/v1/food/bookings/:bookingId/cancel
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "cancellation_reason": "Changed my mind"
}

Response (200):
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "booking": {...}
  }
}
```

#### 6. Add Food Booking Review
```http
POST /api/v1/food/bookings/:bookingId/review
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "rating": 5,
  "review": "Excellent food and service!"
}

Response (200):
{
  "success": true,
  "message": "Review added successfully",
  "data": {
    "booking": {...}
  }
}
```

---

### 🎉 Event Booking Endpoints

#### 1. Create Event Booking
```http
POST /api/v1/events/bookings
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "event_id": "64a1234567890abcdef12345",
  "number_of_tickets": 2,
  "attendees": [
    {
      "name": "John Doe",
      "email": "john@example.com"
    },
    {
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
  ],
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "ticket_type": "general",
  "special_requests": "Wheelchair accessible seats",
  "booking_fee": 2.00,
  "tax": 5.00
}

Response (201):
{
  "success": true,
  "message": "Event booking created successfully",
  "data": {
    "booking": {
      "_id": "64a1234567890abcdef12345",
      "booking_number": "EB1728123456780001",
      "tourist_id": {...},
      "event_id": {...},
      "ticket_numbers": ["TK1728123456781", "TK1728123456782"],
      "total_amount": 107.00,
      "status": "pending"
    }
  }
}
```

#### 2. Get Tourist Event Bookings
```http
GET /api/v1/events/bookings/tourist
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "bookings": [...],
    "pagination": {...}
  }
}
```

#### 3. Get Manager Event Bookings
```http
GET /api/v1/events/bookings/manager?status=pending
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "data": {
    "bookings": [...],
    "pagination": {...}
  }
}
```

#### 4. Check-in to Event
```http
POST /api/v1/events/bookings/:bookingId/checkin
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Check-in successful",
  "data": {
    "booking": {
      "status": "checked_in",
      "checked_in": true,
      "check_in_time": "2025-10-05T18:00:00.000Z"
    }
  }
}
```

---

### 🏨 Hotel Booking Endpoints

#### 1. Create Hotel Booking
```http
POST /api/v1/hotels/bookings
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "hotel_manager_id": "64a1234567890abcdef12345",
  "booking_type": "room",
  "rooms": [
    {
      "room_id": "64a9876543210fedcba09876",
      "number_of_rooms": 1,
      "amenities_requested": ["wifi", "breakfast"]
    }
  ],
  "check_in_date": "2025-10-10",
  "check_out_date": "2025-10-12",
  "number_of_guests": 2,
  "number_of_adults": 2,
  "primary_guest": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  },
  "special_requests": "High floor room please",
  "service_charges": 10.00,
  "tax": 25.00
}

Response (201):
{
  "success": true,
  "message": "Hotel booking created successfully",
  "data": {
    "booking": {
      "_id": "64a1234567890abcdef12345",
      "booking_number": "HB1728123456780001",
      "confirmation_code": "HB1728123456780001-A1B2C3",
      "number_of_nights": 2,
      "total_amount": 335.00,
      "status": "pending"
    }
  }
}
```

#### 2. Check-in Guest
```http
POST /api/v1/hotels/bookings/:bookingId/checkin
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Check-in successful",
  "data": {
    "booking": {
      "status": "checked_in",
      "actual_check_in": "2025-10-10T14:00:00.000Z"
    }
  }
}
```

#### 3. Check-out Guest
```http
POST /api/v1/hotels/bookings/:bookingId/checkout
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "extra_charges": 50.00
}

Response (200):
{
  "success": true,
  "message": "Check-out successful",
  "data": {
    "booking": {
      "status": "checked_out",
      "actual_check_out": "2025-10-12T11:00:00.000Z",
      "extra_charges": 50.00,
      "total_amount": 385.00
    }
  }
}
```

---

### 🗺️ Tour Guide Booking Endpoints

#### 1. Create Tour Booking
```http
POST /api/v1/tours/bookings
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "tour_guide_id": "64a1234567890abcdef12345",
  "booking_type": "package",
  "trip_package_id": "64a9876543210fedcba09876",
  "destination": "Paris, France",
  "start_date": "2025-10-15",
  "end_date": "2025-10-20",
  "number_of_people": 2,
  "travelers": [
    {
      "name": "John Doe",
      "age": 30
    },
    {
      "name": "Jane Doe",
      "age": 28
    }
  ],
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "language_preference": "English",
  "special_requests": "Vegetarian meals",
  "transportation_required": true,
  "accommodation_required": true,
  "meals_required": true
}

Response (201):
{
  "success": true,
  "message": "Tour booking created successfully",
  "data": {
    "booking": {
      "_id": "64a1234567890abcdef12345",
      "booking_number": "TG1728123456780001",
      "duration_days": 5,
      "total_amount": 1500.00,
      "status": "pending"
    }
  }
}
```

#### 2. Start Trip
```http
POST /api/v1/tours/bookings/:bookingId/start
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Trip started successfully",
  "data": {
    "booking": {
      "status": "in_progress",
      "trip_started": true,
      "trip_start_time": "2025-10-15T08:00:00.000Z"
    }
  }
}
```

#### 3. Complete Trip
```http
POST /api/v1/tours/bookings/:bookingId/complete
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Trip completed successfully",
  "data": {
    "booking": {
      "status": "completed",
      "trip_completed": true,
      "trip_completion_time": "2025-10-20T18:00:00.000Z"
    }
  }
}
```

---

## 📊 Status Flow Diagrams

### Food Order Status Flow
```
pending → confirmed → preparing → ready → out_for_delivery → delivered → completed
   ↓           ↓
cancelled   rejected
```

### Event Booking Status Flow
```
pending → confirmed → checked_in → completed
   ↓           ↓
cancelled   rejected
```

### Hotel Booking Status Flow
```
pending → confirmed → checked_in → checked_out
   ↓
cancelled/rejected/no_show
```

### Tour Booking Status Flow
```
pending → confirmed → in_progress → completed
   ↓           ↓
cancelled   rejected
```

---

## 🧪 Testing with Postman

### Setup
1. Import `API_COLLECTION.json` into Postman
2. Set environment variables:
   - `base_url`: http://localhost:8085/api/v1
   - `auth_token`: (will be set automatically after login)

### Test Flow
1. **Register/Login** → Get auth token
2. **Create Booking** → Get booking ID
3. **Get Bookings** → View all bookings
4. **Update Status** → Accept/Reject booking
5. **Cancel Booking** → Test cancellation
6. **Add Review** → Test review system

### Example: Complete Food Booking Flow
```bash
# 1. Login as Tourist
POST /auth/login
Body: { "email": "tourist@example.com", "password": "password123" }
→ Save token

# 2. Create Food Booking
POST /food/bookings
Headers: Authorization: Bearer <token>
Body: { provider_id, items, ... }
→ Save booking_id

# 3. Login as Food Provider
POST /auth/login
Body: { "email": "provider@example.com", "password": "password123" }
→ Save new token

# 4. Get Provider Bookings
GET /food/bookings/provider?status=pending
Headers: Authorization: Bearer <provider_token>
→ See the booking

# 5. Accept Booking
PUT /food/bookings/:bookingId/status
Headers: Authorization: Bearer <provider_token>
Body: { "status": "confirmed", "provider_response": "Order confirmed!" }

# 6. Login back as Tourist
POST /auth/login
Body: { "email": "tourist@example.com", "password": "password123" }

# 7. View Booking
GET /food/bookings/tourist
Headers: Authorization: Bearer <tourist_token>
→ See status changed to "confirmed"

# 8. Add Review (after completion)
POST /food/bookings/:bookingId/review
Headers: Authorization: Bearer <tourist_token>
Body: { "rating": 5, "review": "Great food!" }
```

---

## 🔍 Query Parameters

### Common Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `status` | string | Filter by booking status | `?status=pending` |
| `page` | number | Page number for pagination | `?page=1` |
| `limit` | number | Items per page (max 50) | `?limit=10` |
| `sort` | string | Sort field and order | `?sort=-createdAt` |

### Status Values

#### Food Bookings
- `pending`, `confirmed`, `preparing`, `ready`, `out_for_delivery`, `delivered`, `completed`, `cancelled`, `rejected`

#### Event Bookings
- `pending`, `confirmed`, `checked_in`, `completed`, `cancelled`, `rejected`

#### Hotel Bookings
- `pending`, `confirmed`, `checked_in`, `checked_out`, `cancelled`, `rejected`, `no_show`

#### Tour Bookings
- `pending`, `confirmed`, `in_progress`, `completed`, `cancelled`, `rejected`

---

## ⚠️ Error Responses

### Standard Error Format
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (only in development)"
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

---

## 📝 Important Notes

1. **Authentication**: Always include Bearer token in Authorization header
2. **Date Format**: Use ISO 8601 format (YYYY-MM-DD)
3. **Pagination**: Default page size is 10, maximum is 50
4. **IDs**: All IDs are MongoDB ObjectIds (24 hex characters)
5. **Timestamps**: All timestamps are in UTC

---

## 🚀 Quick Start Testing Guide

1. **Import Collection**: Import `API_COLLECTION.json` into Postman
2. **Set Variables**: Set `base_url` in Postman environment
3. **Register User**: Use Register endpoint
4. **Login**: Token will be saved automatically
5. **Test Endpoints**: All endpoints ready to test!

---

## 📞 Support

For API issues or questions:
- Documentation: `/workspace/COMPLETE_API_DOCUMENTATION.md`
- Collection: `/workspace/API_COLLECTION.json`
- Backend Code: `/workspace/backend/src/`