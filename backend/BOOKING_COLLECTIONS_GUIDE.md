# Booking Collections Guide

This document describes all booking collections in the Tourvana system, their purpose, and API endpoints.

## Overview

The Tourvana platform has 4 main booking collections for different service types:

1. **TourGuideBooking** - For tour guide and trip package bookings
2. **FoodMenuBooking** - For individual food menu item orders
3. **FoodPackageBooking** - For food package bookings (catering, events)
4. **EventTicketBooking** - For event ticket purchases

## Booking Collections

### 1. TourGuideBooking Collection

**Collection Name:** `tourguidebookings`
**Model:** `TourGuideBooking`
**Location:** `backend/src/models/Booking/TourGuideBooking.model.js`

#### Schema Fields:
- `booking_number` - Unique booking reference (auto-generated, format: TG{timestamp}{random})
- `tourist_id` - Reference to tourist User
- `tour_guide_id` - Reference to tour guide User
- `booking_type` - 'package' or 'custom'
- `trip_package_id` - Reference to TripPackage (if package booking)
- `destination` - Tour destination
- `start_date` / `end_date` - Tour dates
- `number_of_people` - Group size
- `travelers` - Array of traveler details
- `contact_name`, `contact_email`, `contact_phone` - Contact information
- `special_requests`, `dietary_requirements`, `accessibility_requirements`
- `transportation_required`, `accommodation_required`, `meals_required` - Service flags
- `base_price`, `total_amount` - Pricing
- `status` - 'pending', 'confirmed', 'rejected', 'in_progress', 'completed', 'cancelled'

#### API Endpoints:

**Tourist Endpoints:**
- `POST /api/v1/tours/bookings` - Create tour booking
- `GET /api/v1/tours/bookings/tourist` - Get tourist's tour bookings
- `GET /api/v1/tours/bookings/:bookingId` - Get booking details
- `PUT /api/v1/tours/bookings/:bookingId/cancel` - Cancel booking
- `POST /api/v1/tours/bookings/:bookingId/review` - Add review

**Tour Guide Endpoints:**
- `GET /api/v1/tours/bookings/guide` - Get guide's bookings
- `PUT /api/v1/tours/bookings/:bookingId/status` - Update booking status (accept/confirm/reject)
- `PUT /api/v1/tours/bookings/:bookingId/start` - Start trip
- `PUT /api/v1/tours/bookings/:bookingId/complete` - Complete trip

### 2. FoodMenuBooking Collection

**Collection Name:** `foodmenubookings`
**Model:** `FoodMenuBooking`
**Location:** `backend/src/models/Booking/FoodMenuBooking.model.js`

#### Schema Fields:
- `booking_number` - Unique booking reference (format: FMB{timestamp}{random})
- `tourist_id` - Reference to tourist User
- `provider_id` - Reference to food provider User
- `items` - Array of ordered menu items with quantities
- `booking_date`, `delivery_time` - Order timing
- `service_type` - 'delivery', 'pickup', or 'dine_in'
- `delivery_address` - Full address object
- `contact_name`, `contact_email`, `contact_phone`
- `dietary_restrictions`, `allergies`
- `subtotal`, `delivery_fee`, `tax`, `discount`, `total_amount`
- `status` - 'pending', 'accepted', 'confirmed', 'rejected', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'

#### API Endpoints:

**Tourist Endpoints:**
- `POST /api/v1/food-menu-bookings` - Create food menu booking
- `GET /api/v1/food-menu-bookings/tourist` - Get tourist's bookings
- `GET /api/v1/food-menu-bookings/:bookingId` - Get booking details
- `PUT /api/v1/food-menu-bookings/:bookingId/cancel` - Cancel booking

**Provider Endpoints:**
- `GET /api/v1/food-menu-bookings/provider` - Get provider's bookings
- `PUT /api/v1/food-menu-bookings/:bookingId/accept` - Accept booking
- `PUT /api/v1/food-menu-bookings/:bookingId/confirm` - Confirm booking
- `PUT /api/v1/food-menu-bookings/:bookingId/reject` - Reject booking
- `PUT /api/v1/food-menu-bookings/:bookingId/status` - Update status (preparing/ready/delivered)

### 3. FoodPackageBooking Collection

**Collection Name:** `foodpackagebookings`
**Model:** `FoodPackageBooking`
**Location:** `backend/src/models/Booking/FoodPackageBooking.model.js`

#### Schema Fields:
- `booking_number` - Unique booking reference (format: FPB{timestamp}{random})
- `tourist_id` - Reference to tourist User
- `provider_id` - Reference to food provider User
- `package_id` - Reference to FoodPackage
- `package_name`, `package_description`, `package_items` - Package snapshot
- `number_of_packages` - Quantity
- `booking_date`, `delivery_time`
- `service_type` - 'delivery', 'pickup', or 'catering'
- `event_type`, `event_date`, `guest_count` - Event details (if catering)
- `delivery_address`
- `contact_name`, `contact_email`, `contact_phone`
- `package_price`, `subtotal`, `delivery_fee`, `service_charge`, `tax`, `discount`, `total_amount`
- `status` - 'pending', 'accepted', 'confirmed', 'rejected', 'preparing', 'ready', 'delivered', 'completed', 'cancelled'

#### API Endpoints:

**Tourist Endpoints:**
- `POST /api/v1/food-package-bookings` - Create food package booking
- `GET /api/v1/food-package-bookings/tourist` - Get tourist's bookings
- `GET /api/v1/food-package-bookings/:bookingId` - Get booking details
- `PUT /api/v1/food-package-bookings/:bookingId/cancel` - Cancel booking

**Provider Endpoints:**
- `GET /api/v1/food-package-bookings/provider` - Get provider's bookings
- `PUT /api/v1/food-package-bookings/:bookingId/accept` - Accept booking
- `PUT /api/v1/food-package-bookings/:bookingId/confirm` - Confirm booking
- `PUT /api/v1/food-package-bookings/:bookingId/reject` - Reject booking
- `PUT /api/v1/food-package-bookings/:bookingId/status` - Update status

### 4. EventTicketBooking Collection

**Collection Name:** `eventticketbookings`
**Model:** `EventTicketBooking`
**Location:** `backend/src/models/Booking/EventTicketBooking.model.js`

#### Schema Fields:
- `booking_number` - Unique booking reference (format: ETB{timestamp}{random})
- `confirmation_code` - Check-in code (format: EC{random})
- `tourist_id` - Reference to tourist User
- `event_id` - Reference to Event
- `event_manager_id` - Reference to event manager User
- `event_title`, `event_date`, `event_location` - Event snapshot
- `number_of_tickets` - Ticket quantity
- `ticket_type` - 'regular', 'vip', 'early_bird', 'group', 'student', 'general'
- `attendees` - Array of attendee details
- `contact_name`, `contact_email`, `contact_phone`
- `ticket_price`, `subtotal`, `service_fee`, `tax`, `discount`, `total_amount`
- `checked_in` - Boolean flag
- `check_in_time` - Timestamp
- `status` - 'pending', 'accepted', 'confirmed', 'rejected', 'checked_in', 'completed', 'cancelled', 'no_show'

#### API Endpoints:

**Tourist Endpoints:**
- `POST /api/v1/event-ticket-bookings` - Create event ticket booking
- `GET /api/v1/event-ticket-bookings/tourist` - Get tourist's bookings
- `GET /api/v1/event-ticket-bookings/:bookingId` - Get booking details
- `PUT /api/v1/event-ticket-bookings/:bookingId/cancel` - Cancel booking

**Event Manager Endpoints:**
- `GET /api/v1/event-ticket-bookings/event-manager` - Get manager's bookings
- `PUT /api/v1/event-ticket-bookings/:bookingId/accept` - Accept booking
- `PUT /api/v1/event-ticket-bookings/:bookingId/confirm` - Confirm booking
- `PUT /api/v1/event-ticket-bookings/:bookingId/reject` - Reject booking
- `PUT /api/v1/event-ticket-bookings/:bookingId/checkin` - Check-in attendee

## Unified Booking Endpoints

For tourists to view all their bookings across all types:

- `GET /api/v1/unified-bookings/tourist/all` - Get all bookings for tourist
  - Query params: `status`, `booking_type`, `page`, `limit`, `sort_by`
- `GET /api/v1/unified-bookings/tourist/statistics` - Get booking statistics
  - Query params: `start_date`, `end_date`

For providers to view all their bookings:

- `GET /api/v1/unified-bookings/provider/all` - Get all bookings for provider
  - Query params: `status`, `booking_type`, `page`, `limit`

## Common Status Flow

### Tourist Booking Flow:
1. **pending** - Initial booking request
2. **accepted** - Provider accepts the request
3. **confirmed** - Booking is confirmed (payment received)
4. **in_progress/preparing** - Service is being prepared/executed
5. **completed** - Service completed successfully
6. **rejected** - Provider rejects the booking
7. **cancelled** - Booking cancelled by tourist or provider

## Authentication

All booking endpoints require authentication via JWT token:
```
Authorization: Bearer <token>
```

The token is obtained from the login endpoint and contains user information including `userId` and `primary_role`.

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created successfully
- `400` - Bad request / Validation error
- `401` - Unauthorized / No token
- `403` - Forbidden / Wrong role
- `404` - Resource not found
- `500` - Server error

## Testing

Run the test script to verify all booking endpoints:

```bash
cd backend
node test-booking-apis.js
```

This will check connectivity to all booking endpoints and report their status.
