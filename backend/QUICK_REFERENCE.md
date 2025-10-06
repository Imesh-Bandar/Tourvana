# Quick Reference Guide - New Booking System

## Quick Start

### 1. Install Dependencies (if not already done)
```bash
cd /workspace/backend
npm install
```

### 2. Start the Server
```bash
cd /workspace/backend
npm start
# OR
node server.js
```

### 3. Base URLs
- Development: `http://localhost:8085/api/v1`
- Production: Update as per your deployment

## API Endpoints Quick Reference

### Food Menu Bookings
```
POST   /food-menu-bookings                    - Create
GET    /food-menu-bookings/tourist            - List (tourist)
GET    /food-menu-bookings/provider           - List (provider)
GET    /food-menu-bookings/:id                - Details
PUT    /food-menu-bookings/:id/accept         - Accept
PUT    /food-menu-bookings/:id/confirm        - Confirm
PUT    /food-menu-bookings/:id/reject         - Reject
PUT    /food-menu-bookings/:id/status         - Update status
PUT    /food-menu-bookings/:id/cancel         - Cancel
```

### Food Package Bookings
```
POST   /food-package-bookings                 - Create
GET    /food-package-bookings/tourist         - List (tourist)
GET    /food-package-bookings/provider        - List (provider)
GET    /food-package-bookings/:id             - Details
PUT    /food-package-bookings/:id/accept      - Accept
PUT    /food-package-bookings/:id/confirm     - Confirm
PUT    /food-package-bookings/:id/reject      - Reject
PUT    /food-package-bookings/:id/status      - Update status
PUT    /food-package-bookings/:id/cancel      - Cancel
```

### Event Ticket Bookings
```
POST   /event-ticket-bookings                 - Create
GET    /event-ticket-bookings/tourist         - List (tourist)
GET    /event-ticket-bookings/event-manager   - List (event manager)
GET    /event-ticket-bookings/:id             - Details
PUT    /event-ticket-bookings/:id/accept      - Accept
PUT    /event-ticket-bookings/:id/confirm     - Confirm
PUT    /event-ticket-bookings/:id/reject      - Reject
PUT    /event-ticket-bookings/:id/checkin     - Check-in
PUT    /event-ticket-bookings/:id/cancel      - Cancel
```

### Unified Bookings (All Types)
```
GET    /unified-bookings/tourist/all          - All bookings (tourist)
GET    /unified-bookings/tourist/statistics   - Statistics (tourist)
GET    /unified-bookings/provider/all         - All bookings (provider)
```

## Authentication

All endpoints require JWT token:
```bash
Authorization: Bearer <your_jwt_token>
```

## Status Flow

```
Booking Creation:
pending → accepted → confirmed → [in progress] → completed

Alternative paths:
pending → rejected (by provider)
pending/accepted/confirmed → cancelled (by either party)
```

## Common Query Parameters

### List Endpoints
- `status` - Filter by status (pending, accepted, confirmed, etc.)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 50)

### Unified Endpoints
- `booking_type` - Filter by type (tour_guide, food_menu, food_package, event_ticket, food, event)
- `sort_by` - Sort field (createdAt, booking_date, total_amount)

## Example Requests

### Create Food Menu Booking
```bash
curl -X POST http://localhost:8085/api/v1/food-menu-bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "provider_id": "provider_id",
    "items": [{
      "menu_item_id": "item_id",
      "quantity": 2
    }],
    "booking_date": "2025-10-15",
    "delivery_time": "18:00",
    "contact_name": "John Doe",
    "contact_email": "john@example.com",
    "contact_phone": "+1234567890"
  }'
```

### Get All Tourist Bookings
```bash
curl -X GET "http://localhost:8085/api/v1/unified-bookings/tourist/all?status=all" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Accept Booking (Provider)
```bash
curl -X PUT http://localhost:8085/api/v1/food-menu-bookings/BOOKING_ID/accept \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PROVIDER_TOKEN" \
  -d '{
    "provider_response": "Accepted!",
    "estimated_preparation_time": "30 minutes"
  }'
```

### Cancel Booking
```bash
curl -X PUT http://localhost:8085/api/v1/food-menu-bookings/BOOKING_ID/cancel \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "cancellation_reason": "Change of plans"
  }'
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Collections Created

1. `foodmenubookings` - Food menu item bookings
2. `foodpackagebookings` - Food package bookings
3. `eventticketbookings` - Event ticket bookings

## Testing

Run the test script:
```bash
# Set environment variables first
export TOURIST_TOKEN="your_token"
export FOOD_PROVIDER_TOKEN="your_token"
export EVENT_MANAGER_TOKEN="your_token"
export TEST_PROVIDER_ID="provider_id"
export TEST_MENU_ITEM_ID="menu_item_id"
export TEST_PACKAGE_ID="package_id"
export TEST_EVENT_ID="event_id"

# Run tests
node backend/test-new-booking-apis.js
```

## File Locations

### Models
- `backend/src/models/Booking/FoodMenuBooking.model.js`
- `backend/src/models/Booking/FoodPackageBooking.model.js`
- `backend/src/models/Booking/EventTicketBooking.model.js`

### Controllers
- `backend/src/controller/booking/FoodMenuBookingController.js`
- `backend/src/controller/booking/FoodPackageBookingController.js`
- `backend/src/controller/booking/EventTicketBookingController.js`
- `backend/src/controller/booking/UnifiedBookingController.js`

### Routes
- `backend/src/routes/Booking/FoodMenuBookingRoutes.js`
- `backend/src/routes/Booking/FoodPackageBookingRoutes.js`
- `backend/src/routes/Booking/EventTicketBookingRoutes.js`
- `backend/src/routes/Booking/UnifiedBookingRoutes.js`

## Troubleshooting

### Server won't start
1. Check if MongoDB is running
2. Verify `.env` file exists with correct values
3. Run `npm install` to ensure dependencies are installed

### "Token invalid" error
1. Verify token is not expired
2. Check Authorization header format: `Bearer <token>`
3. Ensure user exists in database

### "Booking not found" error
1. Verify booking ID is correct
2. Check if user has permission to access the booking

### "Cannot cancel booking" error
1. Check booking status (only pending/accepted/confirmed can be cancelled)
2. Verify cancellation policy (typically 24 hours before)

## Important Notes

1. **All endpoints require authentication** - Don't forget the Authorization header
2. **Status transitions are enforced** - Can't skip from pending directly to completed
3. **Email notifications are sent** - Ensure email service is configured
4. **Timestamps are in UTC** - Convert to local timezone in frontend
5. **Booking numbers are auto-generated** - Don't try to specify them
6. **Cancellation charges apply** - Based on time until booking date

## Need More Help?

- Full API documentation: `backend/NEW_BOOKING_APIS.md`
- Implementation details: `backend/IMPLEMENTATION_SUMMARY.md`
- Test script: `backend/test-new-booking-apis.js`
