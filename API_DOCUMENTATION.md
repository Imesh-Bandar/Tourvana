# 📚 Tourism Platform API Documentation

## Base URLs
- **Development**: `http://localhost:8085/api/v1`
- **Production**: `https://your-domain.com/api/v1`

## Table of Contents
1. [Authentication](#authentication)
2. [Tourist APIs](#tourist-apis)
3. [Tour Guide APIs](#tour-guide-apis)
4. [Event Manager APIs](#event-manager-apis)
5. [Food Provider APIs](#food-provider-apis)
6. [Hotel Manager APIs](#hotel-manager-apis)
7. [Admin APIs](#admin-apis)
8. [Common Patterns](#common-patterns)

---

## Authentication

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "confirm_password": "SecurePass123!",
  "contact_number": "+1234567890",
  "primary_role": "tourist"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": "...", "email": "...", "name": "..." },
    "token": "eyJhbGc..."
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGc..."
  }
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "name": "...",
      "email": "...",
      "primary_role": "tourist",
      "profile_picture": "...",
      "is_verified": true
    }
  }
}
```

---

## Tourist APIs

### 1. Search Tours

#### Get All Public Tour Packages
```http
GET /trip-packages/public
Query Parameters:
  - page: 1
  - limit: 12
  - destination: "Paris"
  - tour_type: "cultural"
  - min_price: 100
  - max_price: 500
  - duration_min: 3
  - duration_max: 7
  - difficulty_level: "easy"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "packages": [
      {
        "_id": "...",
        "package_name": "Paris Cultural Tour",
        "description": "...",
        "destination": "Paris",
        "tour_type": "cultural",
        "duration": { "days": 5, "nights": 4 },
        "price_per_person": 350,
        "difficulty_level": "easy",
        "images": ["url1", "url2"],
        "cover_image": "url",
        "tour_guide_id": {
          "_id": "...",
          "name": "Guide Name",
          "profile_picture": "...",
          "average_rating": 4.5
        },
        "average_rating": 4.8,
        "total_reviews": 124,
        "is_active": true
      }
    ],
    "pagination": {
      "total": 45,
      "totalPages": 4,
      "currentPage": 1,
      "pageSize": 12
    }
  }
}
```

#### Get Package Details
```http
GET /trip-packages/public/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "package_name": "Paris Cultural Tour",
    "description": "...",
    "destination": "Paris",
    "itinerary": [
      {
        "day": 1,
        "title": "Arrival",
        "description": "...",
        "activities": ["Activity 1", "Activity 2"],
        "meals": ["Dinner"],
        "accommodation": "Hotel Name"
      }
    ],
    "inclusions": ["Accommodation", "Meals", "Transport"],
    "exclusions": ["Airfare", "Personal expenses"],
    "available_dates": [
      {
        "start_date": "2024-06-15",
        "end_date": "2024-06-20",
        "available_spots": 5
      }
    ]
  }
}
```

### 2. Search Events

#### Get All Public Events
```http
GET /Event-Manager/public
Query Parameters:
  - page: 1
  - limit: 12
  - manager_id: "..."
  - upcoming: true
  - category: "concert"
  - location: "New York"
  - date_from: "2024-06-01"
  - date_to: "2024-12-31"
  - price_min: 0
  - price_max: 100
  - sort: "date" | "price_low" | "price_high" | "popularity"
```

**Response:**
```json
{
  "success": true,
  "count": 15,
  "pagination": {
    "totalPages": 2,
    "currentPage": 1,
    "pageSize": 12,
    "total": 15
  },
  "data": {
    "events": [
      {
        "_id": "...",
        "title": "Summer Music Festival",
        "description": "...",
        "event_type": "concert",
        "event_date": "2024-07-15T18:00:00Z",
        "location": "Central Park",
        "ticket_price": 75,
        "capacity": 500,
        "sold_tickets": 120,
        "images": ["url1", "url2"],
        "cover_image": "url",
        "manager_id": {
          "_id": "...",
          "name": "Event Organizer",
          "business_name": "Events Co"
        },
        "ticket_types": [
          {
            "name": "General Admission",
            "price": 75,
            "available": 380,
            "sold": 120
          }
        ]
      }
    ]
  }
}
```

### 3. Search Food

#### Get All Food Items (Public)
```http
GET /public/food/items
Query Parameters:
  - page: 1
  - limit: 20
  - category: "appetizer"
  - provider_id: "..."
  - is_available: true
```

**Response:**
```json
{
  "success": true,
  "count": 25,
  "totalCount": 150,
  "pagination": {
    "currentPage": 1,
    "totalPages": 8,
    "pageSize": 20
  },
  "data": [
    {
      "_id": "...",
      "name": "Caesar Salad",
      "description": "...",
      "price": 12.99,
      "category": "appetizer",
      "image_url": "url",
      "ingredients": ["Lettuce", "Chicken", "Dressing"],
      "dietary_info": ["Gluten-Free Available"],
      "is_available": true,
      "provider_id": {
        "_id": "...",
        "name": "Restaurant Name",
        "contact_number": "..."
      }
    }
  ]
}
```

#### Search Food Items
```http
GET /public/food/search
Query Parameters:
  - search: "pizza"
  - category: "main"
  - price_min: 10
  - price_max: 30
  - provider_id: "..."
  - page: 1
  - limit: 20
```

### 4. Search Hotels

#### Get Available Rooms
```http
GET /public/hotels/rooms/available
Query Parameters:
  - location: "New York"
  - room_type: "deluxe"
  - check_in: "2024-07-01"
  - check_out: "2024-07-05"
  - capacity: 2
  - page: 1
  - limit: 12
```

**Response:**
```json
{
  "success": true,
  "data": {
    "rooms": [
      {
        "_id": "...",
        "room_type": "deluxe",
        "description": "...",
        "price_per_night": 150,
        "capacity": 2,
        "amenities": ["WiFi", "TV", "AC", "Mini Bar"],
        "images": ["url1", "url2", "url3"],
        "is_available": true,
        "location": "New York",
        "manager_id": {
          "_id": "...",
          "name": "Hotel Manager",
          "business_name": "Grand Hotel"
        }
      }
    ]
  }
}
```

#### Check Room Availability
```http
GET /hotel-manager/rooms/:id/availability
Query Parameters:
  - check_in: "2024-07-01"
  - check_out: "2024-07-05"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "is_available": true,
    "room_id": "...",
    "check_in": "2024-07-01",
    "check_out": "2024-07-05"
  }
}
```

### 5. Cart Management

#### Add to Cart
```http
POST /cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "item_id": "...",
  "quantity": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Item added to cart successfully",
  "data": {
    "cart_id": "...",
    "items": [...]
  }
}
```

#### Get Cart
```http
GET /cart
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "cart_id": "...",
    "items": [
      {
        "item_id": "...",
        "name": "Caesar Salad",
        "price": 12.99,
        "quantity": 2,
        "subtotal": 25.98
      }
    ],
    "subtotal": 25.98,
    "tax": 2.60,
    "delivery_fee": 5.00,
    "total": 33.58
  }
}
```

#### Update Cart Item
```http
PUT /cart/update/:itemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

#### Remove from Cart
```http
DELETE /cart/remove/:itemId
Authorization: Bearer <token>
```

#### Checkout Cart
```http
POST /cart/checkout
Authorization: Bearer <token>
Content-Type: application/json

{
  "delivery_address": "123 Main St",
  "delivery_time": "2024-06-15T18:00:00Z",
  "special_instructions": "Ring doorbell",
  "payment_method": "credit_card"
}
```

### 6. Create Bookings

#### Book Tour Package
```http
POST /booking/tour-guide/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "package_id": "...",
  "booking_date": "2024-07-15",
  "end_date": "2024-07-20",
  "number_of_people": 2,
  "special_requests": "Vegetarian meals",
  "contact_number": "+1234567890",
  "emergency_contact": "+0987654321"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "booking_id": "...",
    "booking_number": "TG20240615001",
    "status": "pending",
    "total_amount": 700,
    "package_details": {...}
  }
}
```

#### Book Event
```http
POST /booking/event/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "event_id": "...",
  "number_of_tickets": 2,
  "ticket_type": "General Admission",
  "attendees": [
    {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890"
    }
  ]
}
```

#### Book Hotel Room
```http
POST /booking/hotel/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "room_id": "...",
  "check_in_date": "2024-07-01",
  "check_out_date": "2024-07-05",
  "number_of_guests": 2,
  "special_requests": "Late check-in"
}
```

### 7. View Bookings

#### Get All My Bookings (Unified)
```http
GET /booking/tour-guide/my-bookings
Authorization: Bearer <token>

GET /booking/event/my-bookings
Authorization: Bearer <token>

GET /booking/hotel/my-bookings
Authorization: Bearer <token>

GET /food/orders/my-orders
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "bookings": [
      {
        "_id": "...",
        "booking_number": "TG20240615001",
        "package_id": {...},
        "booking_date": "2024-07-15",
        "number_of_people": 2,
        "status": "confirmed",
        "total_amount": 700,
        "created_at": "2024-06-15T10:30:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

#### Cancel Booking
```http
POST /booking/tour-guide/:bookingId/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Change of plans"
}
```

### 8. View Provider Details

#### Get Provider Profile
```http
GET /search/providers/:providerId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "name": "Provider Name",
      "email": "provider@example.com",
      "business_name": "Business Name",
      "profile_picture": "url",
      "bio": "...",
      "location": "New York",
      "contact_number": "+1234567890",
      "average_rating": 4.7,
      "total_reviews": 89,
      "is_verified": true,
      "primary_role": "tour_guide"
    }
  }
}
```

#### Get Provider Gallery
```http
GET /provider/gallery/public/:providerId
```

**Response:**
```json
{
  "success": true,
  "data": {
    "images": [
      {
        "id": "0",
        "path": "uploads/gallery/...",
        "url": "http://localhost:8085/uploads/gallery/..."
      }
    ]
  }
}
```

---

## Tour Guide APIs

### 1. Package Management

#### Create Trip Package
```http
POST /trip-packages
Authorization: Bearer <token>
Content-Type: multipart/form-data

package_name: "Amazing Paris Tour"
description: "Explore the beautiful city of Paris"
destination: "Paris"
tour_type: "cultural"
duration: {"days": 5, "nights": 4}
price_per_person: 350
min_group_size: 2
max_group_size: 10
difficulty_level: "easy"
languages_offered: ["English", "French"]
inclusions: ["Hotel", "Meals", "Transport"]
exclusions: ["Airfare"]
itinerary: [{"day": 1, "title": "Arrival", ...}]
images: [file1, file2, file3]
cover_image: file
```

**Response:**
```json
{
  "success": true,
  "message": "Trip package created successfully",
  "data": {
    "_id": "...",
    "package_name": "Amazing Paris Tour",
    "tour_guide_id": "...",
    "is_active": true,
    ...
  }
}
```

#### Get My Packages
```http
GET /trip-packages/guide/my-packages
Authorization: Bearer <token>
Query Parameters:
  - page: 1
  - limit: 10
  - sort_by: "createdAt"
  - sort_order: "desc"
```

#### Update Package
```http
PUT /trip-packages/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price_per_person": 375,
  "is_active": true
}
```

#### Delete Package
```http
DELETE /trip-packages/:id
Authorization: Bearer <token>
```

### 2. Booking Management

#### Get All Bookings
```http
GET /tour-guide/bookings
Authorization: Bearer <token>
Query Parameters:
  - status: "pending" | "confirmed" | "completed" | "cancelled"
  - page: 1
  - limit: 10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "bookings": [
      {
        "_id": "...",
        "booking_number": "TG20240615001",
        "tourist_id": {...},
        "package_id": {...},
        "status": "pending",
        "booking_date": "2024-07-15",
        "number_of_people": 2,
        "total_amount": 700,
        "special_requests": "...",
        "created_at": "2024-06-15T10:30:00Z"
      }
    ]
  }
}
```

#### Update Booking Status
```http
PUT /tour-guide/bookings/:bookingId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### Accept Booking
```http
POST /tour-guide/bookings/:bookingId/accept
Authorization: Bearer <token>
```

#### Cancel/Reject Booking
```http
POST /tour-guide/bookings/:bookingId/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Unavailable on those dates"
}
```

### 3. Gallery Management

#### Upload Gallery Images
```http
POST /provider/gallery/upload-multiple
Authorization: Bearer <token>
Content-Type: multipart/form-data

gallery_images: [file1, file2, file3, ...]
```

**Response:**
```json
{
  "success": true,
  "message": "Gallery images uploaded successfully",
  "data": [
    {
      "path": "uploads/gallery/...",
      "url": "http://localhost:8085/uploads/gallery/..."
    }
  ]
}
```

#### Get My Gallery
```http
GET /provider/gallery
Authorization: Bearer <token>
```

#### Delete Gallery Image
```http
DELETE /provider/gallery/:imageId
Authorization: Bearer <token>
```

### 4. Reports

#### Get Booking Report
```http
GET /reports/tour-guide/bookings
Authorization: Bearer <token>
Query Parameters:
  - start_date: "2024-01-01"
  - end_date: "2024-12-31"
  - format: "json" | "pdf"
```

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_bookings": 45,
      "confirmed_bookings": 38,
      "completed_bookings": 32,
      "cancelled_bookings": 7,
      "total_revenue": 15750,
      "average_booking_value": 350,
      "total_guests": 120
    },
    "bookings": [...]
  }
}
```

**Response (PDF):**
Opens PDF in browser with formatted report.

---

## Event Manager APIs

### 1. Event Management

#### Create Event
```http
POST /Event-Manager
Authorization: Bearer <token>
Content-Type: multipart/form-data

title: "Summer Music Festival"
description: "..."
event_type: "concert"
event_date: "2024-07-15T18:00:00Z"
location: "Central Park"
ticket_price: 75
capacity: 500
images: [file1, file2]
cover_image: file
ticket_types: [{"name": "VIP", "price": 150, "available": 50}]
```

#### Get My Events
```http
GET /Event-Manager/my/events
Authorization: Bearer <token>
Query Parameters:
  - is_public: true
  - upcoming: true
  - status: "published"
  - page: 1
  - limit: 10
```

#### Update Event
```http
PUT /Event-Manager/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "ticket_price": 80,
  "capacity": 600
}
```

#### Delete Event
```http
DELETE /Event-Manager/:id
Authorization: Bearer <token>
```

#### Get Event Statistics
```http
GET /Event-Manager/:id/statistics
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_bookings": 120,
    "total_tickets": 145,
    "total_revenue": 10875,
    "bookings_by_status": {
      "pending": 5,
      "confirmed": 100,
      "completed": 10,
      "cancelled": 5
    },
    "capacity_percentage": "24.00",
    "tickets_remaining": 355
  }
}
```

### 2. Booking Management

#### Get Event Bookings
```http
GET /event-manager/bookings
Authorization: Bearer <token>
```

#### Update Booking Status
```http
PUT /event-manager/bookings/:bookingId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### Check-in Attendee
```http
POST /event-manager/bookings/:bookingId/check-in
Authorization: Bearer <token>
```

### 3. Reports

#### Get Booking Report
```http
GET /reports/event-manager/bookings
Authorization: Bearer <token>
Query Parameters:
  - start_date: "2024-01-01"
  - end_date: "2024-12-31"
  - format: "json" | "pdf"
```

#### Export Ticket Orders
```http
GET /reports/event-manager/event/:eventId/tickets
Authorization: Bearer <token>
Query Parameters:
  - format: "pdf" | "csv"
```

**Response:**
Downloads PDF or CSV file with ticket order details.

---

## Food Provider APIs

### 1. Menu Management

#### Create Menu Item
```http
POST /food/menu-items
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Caesar Salad",
  "description": "Fresh romaine lettuce with caesar dressing",
  "price": 12.99,
  "category": "appetizer",
  "image_url": "url",
  "ingredients": ["Lettuce", "Chicken", "Parmesan"],
  "dietary_info": ["Gluten-Free Available"],
  "preparation_time": "15 minutes",
  "is_available": true
}
```

#### Get My Menu Items
```http
GET /food/menu-items
Authorization: Bearer <token>
Query Parameters:
  - page: 1
  - limit: 20
  - category: "appetizer"
  - is_available: true
```

#### Update Menu Item
```http
PUT /food/menu-items/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 13.99,
  "is_available": true
}
```

#### Delete Menu Item
```http
DELETE /food/menu-items/:id
Authorization: Bearer <token>
```

#### Toggle Availability
```http
PATCH /food/menu-items/:id/availability
Authorization: Bearer <token>
```

### 2. Package Management

#### Create Food Package
```http
POST /food/packages
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Family Dinner Package",
  "description": "Perfect for 4 people",
  "items": ["itemId1", "itemId2", "itemId3"],
  "price": 59.99,
  "serves": 4,
  "preparation_time": "45 minutes",
  "images": ["url1", "url2"]
}
```

#### Get My Packages
```http
GET /food/packages/my
Authorization: Bearer <token>
```

### 3. Order Management

#### Get All Orders
```http
GET /food/orders
Authorization: Bearer <token>
Query Parameters:
  - status: "pending" | "confirmed" | "preparing" | "ready" | "delivered"
  - page: 1
  - limit: 20
```

#### Update Order Status
```http
PUT /food/orders/:orderId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "preparing"
}
```

#### Accept Order
```http
POST /food/orders/:orderId/accept
Authorization: Bearer <token>
```

#### Cancel Order
```http
POST /food/orders/:orderId/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Out of ingredients"
}
```

### 4. Reports

#### Get Income Report
```http
GET /reports/food-provider/income
Authorization: Bearer <token>
Query Parameters:
  - start_date: "2024-01-01"
  - end_date: "2024-12-31"
  - format: "json" | "pdf"
```

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_orders": 234,
      "pending_orders": 5,
      "completed_orders": 210,
      "cancelled_orders": 19,
      "total_revenue": 8945.50,
      "average_order_value": 38.23,
      "delivery_orders": 156,
      "dine_in_orders": 78
    },
    "orders": [...]
  }
}
```

---

## Hotel Manager APIs

### 1. Room Management

#### Create Room
```http
POST /hotel-manager/rooms
Authorization: Bearer <token>
Content-Type: multipart/form-data

location: "New York"
room_type: "deluxe"
description: "Luxurious room with city view"
price_per_night: 150
capacity: 2
amenities: ["WiFi", "TV", "AC", "Mini Bar"]
is_available: true
images: [file1, file2, file3]
```

#### Get My Rooms
```http
GET /hotel-manager/rooms/my
Authorization: Bearer <token>
```

#### Update Room
```http
PUT /hotel-manager/rooms/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price_per_night": 175,
  "is_available": true
}
```

#### Delete Room
```http
DELETE /hotel-manager/rooms/:id
Authorization: Bearer <token>
```

#### Check Room Availability
```http
GET /hotel-manager/rooms/:id/availability
Authorization: Bearer <token>
Query Parameters:
  - check_in: "2024-07-01"
  - check_out: "2024-07-05"
```

### 2. Booking Management

#### Get All Bookings
```http
GET /hotel-manager/bookings
Authorization: Bearer <token>
Query Parameters:
  - status: "pending" | "confirmed" | "checked_in" | "checked_out"
  - page: 1
  - limit: 10
```

#### Update Booking Status
```http
PUT /hotel-manager/bookings/:bookingId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### Check-in Guest
```http
POST /hotel-manager/bookings/:bookingId/check-in
Authorization: Bearer <token>
```

#### Check-out Guest
```http
POST /hotel-manager/bookings/:bookingId/check-out
Authorization: Bearer <token>
Content-Type: application/json

{
  "extra_charges": 25.50
}
```

### 3. Reports

#### Get Income Report
```http
GET /reports/hotel-manager/income
Authorization: Bearer <token>
Query Parameters:
  - start_date: "2024-01-01"
  - end_date: "2024-12-31"
  - format: "json" | "pdf"
```

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_bookings": 156,
      "confirmed_bookings": 140,
      "completed_bookings": 125,
      "total_revenue": 23450,
      "average_booking_value": 150,
      "total_nights": 450,
      "total_guests": 298,
      "average_stay_duration": 2.88
    },
    "bookings": [...]
  }
}
```

---

## Admin APIs

### Get Dashboard Stats
```http
GET /admin/dashboard/stats
Authorization: Bearer <token>
```

### Get All Users
```http
GET /admin/users
Authorization: Bearer <token>
Query Parameters:
  - role: "tourist" | "tour_guide" | "event_manager" | "food_provider" | "hotel_manager"
  - is_verified: true
  - is_active: true
  - page: 1
  - limit: 20
```

### Update User Status
```http
PUT /admin/users/:userId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "is_active": false,
  "reason": "Violation of terms"
}
```

### Approve Provider
```http
PUT /admin/users/:userId/provider-status
Authorization: Bearer <token>
Content-Type: application/json

{
  "is_verified": true
}
```

---

## Common Patterns

### Authentication Header
All protected routes require JWT token:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Pagination
Most list endpoints support pagination:
```
?page=1&limit=20
```

### Filtering
Use query parameters for filtering:
```
?status=confirmed&start_date=2024-01-01
```

### Sorting
```
?sort_by=createdAt&sort_order=desc
```

### Error Responses
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

### Success Responses
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

---

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Image Upload

For endpoints accepting images, use `multipart/form-data`:
```
Content-Type: multipart/form-data

Fields:
- cover_image: single file
- images: multiple files
- gallery_images: multiple files
- service_images: multiple files
```

**Supported formats**: JPEG, PNG, GIF, WebP  
**Max file size**: 5MB per image  
**Max files**: 20 images per request

---

## Rate Limiting

- Public endpoints: 100 requests/minute
- Authenticated endpoints: 500 requests/minute
- Upload endpoints: 20 requests/minute

---

## Webhooks (Future)

Coming soon: Real-time notifications for:
- New bookings
- Status updates
- Payment confirmations
- Review submissions
