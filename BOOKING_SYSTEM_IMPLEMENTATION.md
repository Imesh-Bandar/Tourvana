# Booking System Implementation - Complete Guide

## Overview
This document provides a comprehensive overview of the booking system implementation for different service types (Food, Events, Tours, Hotels) with separate database tables and unified provider dashboard displays.

---

## 🗂️ Database Structure

### Separate Booking Tables

The system uses **separate database models** for each booking type to maintain data integrity and allow for specific fields per service type:

#### 1. **Food Bookings** (`FoodBooking` model)
- **Location**: `backend/src/models/Booking/FoodBooking.model.js`
- **Features**:
  - Food items with quantities and special instructions
  - Package bookings (via `package_id`)
  - Delivery/pickup options
  - Dietary restrictions and allergies
  - Status tracking: pending, confirmed, preparing, ready, delivered, cancelled
- **API Endpoints**:
  - `POST /food-bookings` - Create food booking
  - `GET /food-bookings/provider` - Get provider bookings
  - `PUT /food-bookings/:id/status` - Update booking status

#### 2. **Event Bookings** (`EventBooking` model)
- **Location**: `backend/src/models/Booking/EventBooking.model.js`
- **Features**:
  - Ticket-based booking system
  - Multiple attendees support
  - Special requirements and dietary needs
  - Accessibility requirements
  - Status tracking: pending, confirmed, cancelled, checked_in, completed
- **API Endpoints**:
  - `POST /event-bookings/create` - Create event booking
  - `GET /event-bookings/manager` - Get manager bookings
  - `PUT /event-bookings/:id/status` - Update booking status
  - `POST /event-bookings/:id/check-in` - Check-in attendee

#### 3. **Tour Bookings** (`TourBooking` model)
- **Location**: `backend/src/models/Booking/TourBooking.Model.js`
- **Features**:
  - Destination and itinerary tracking
  - Date ranges (start_date, end_date)
  - Group size management
  - Custom and package-based bookings
  - Status tracking: pending, confirmed, in_progress, completed, cancelled, rejected
- **API Endpoints**:
  - `GET /tours/bookings` - Get tour guide bookings
  - `PUT /tours/bookings/:id/status` - Update booking status
  - `PUT /tours/bookings/:id/start-trip` - Start trip
  - `PUT /tours/bookings/:id/complete-trip` - Complete trip

#### 4. **Hotel Bookings** (`HotelBooking` model)
- **Location**: `backend/src/models/Booking/HotelBooking.model.js`
- **Features**:
  - Room-based booking system
  - Check-in/check-out dates
  - Guest management
  - Package and room-only bookings
  - Status tracking: pending, approved, checked_in, checked_out, cancelled
- **API Endpoints**:
  - `POST /hotel-bookings` - Create hotel booking
  - `GET /hotel-bookings/manager` - Get manager bookings
  - `PUT /hotel-bookings/:id/status` - Update booking status
  - `POST /hotel-bookings/:id/checkin` - Check-in guest
  - `POST /hotel-bookings/:id/checkout` - Check-out guest

#### 5. **Food Packages** (`FoodPackage` model)
- **Location**: `backend/src/models/Food/FoodPackage.model.js`
- **Features**:
  - Pre-defined meal packages
  - Serves information
  - Package items list
  - Category and dietary information
- **Usage**: Referenced in FoodBooking via `package_id`
- **API Endpoints**:
  - `POST /food-bookings/package` - Create food package booking
  - `GET /food-provider/packages/all` - Get all packages
  
**Note**: When a tourist books a food package, a `FoodBooking` record is created with:
- ✅ `package_id` populated with package details
- ✅ `items` array containing all package items
- ✅ Package information displayed in provider dashboard
- ✅ Visual "📦 Package" badge in orders table

---

## 🎯 Provider Dashboard Implementation

### Unified Orders Tab System

All provider dashboards now use a **unified ProviderOrdersTab component** that interfaces with a generic provider booking API.

#### Provider Dashboards with Orders Tab:

1. **✅ Food Provider Dashboard**
   - **Location**: `frontend/src/pages/FoodProvider/FoodProviderDashboard.jsx`
   - **Orders Tab**: Custom implementation showing food bookings
   - **Features**: Accept/reject orders, update status, track deliveries

2. **✅ Tour Guide Dashboard**
   - **Location**: `frontend/src/pages/TourGuide/TourGuideDashboard.jsx`
   - **Orders Tab**: Uses `ProviderOrdersTab` component
   - **Features**: Manage tour bookings, start/complete trips

3. **✅ Event Manager Dashboard** *(UPDATED)*
   - **Location**: `frontend/src/pages/EventManager/EventManagerDashboard.jsx`
   - **Orders Tab**: Now includes `ProviderOrdersTab` component
   - **Features**: Manage event bookings, check-in attendees

4. **✅ Hotel Manager Dashboard** *(UPDATED)*
   - **Location**: `frontend/src/pages/HotelManager/HotelManagerDashboard.jsx`
   - **Orders Tab**: Now includes `ProviderOrdersTab` component
   - **Features**: Manage room bookings, check-in/check-out

### ProviderOrdersTab Component
- **Location**: `frontend/src/components/Dashboard/ProviderOrdersTab.jsx`
- **Features**:
  - Unified interface for all booking types
  - Search and filter functionality
  - Status-based filtering
  - Approve/reject booking actions
  - Real-time status updates
  - Pagination support

---

## 📊 Data Flow

### Creating Bookings

#### Food Bookings Flow:
```
Tourist → Browse Food Items/Packages
       → Add to Cart
       → Checkout Form (delivery details, special requests)
       → foodBookingAPI.createBooking()
       → Backend creates FoodBooking record
       → Provider sees booking in Orders tab
```

#### Event Bookings Flow:
```
Tourist → Browse Events
       → Select Event & Tickets
       → Booking Form (attendee details, requirements)
       → eventBookingAPI.createBooking()
       → Backend creates EventBooking record
       → Event Manager sees booking in Orders tab
```

#### Tour Bookings Flow:
```
Tourist → Browse Tour Packages
       → Select Package or Request Custom
       → Booking Form (dates, group size, preferences)
       → tourBookingAPI.createBooking()
       → Backend creates TourBooking record
       → Tour Guide sees booking in Orders tab
```

#### Hotel Bookings Flow:
```
Tourist → Browse Hotels & Rooms
       → Select Room/Package
       → Booking Form (check-in/out dates, guests)
       → hotelBookingAPI.createBooking()
       → Backend creates HotelBooking record
       → Hotel Manager sees booking in Orders tab
```

### Fetching Provider Bookings

Each provider type has dedicated API endpoints:

```javascript
// Food Provider
foodBookingAPI.getProviderBookings({ status: 'pending' })

// Event Manager
eventBookingAPI.getManagerBookings({ status: 'pending' })

// Tour Guide
tourGuideBookingAPI.getGuideBookings()

// Hotel Manager
hotelBookingAPI.getManagerBookings({ status: 'pending' })
```

The **ProviderOrdersTab** component uses a generic **providerBookingAPI** that routes to the appropriate endpoint based on the logged-in user's role.

---

## 🔧 Backend Controllers

### Provider Booking Controller
- **Location**: `backend/src/controller/provider/providerBookingController.js`
- **Features**:
  - Unified endpoint for all provider types
  - Role-based booking retrieval
  - Approve/reject booking functionality
  - Status update management

### Specialized Controllers

1. **Food Booking Controller**
   - Handles food-specific operations
   - Delivery/pickup management
   - Meal preparation status updates

2. **Event Booking Controller**
   - Ticket management
   - Check-in functionality
   - Attendee tracking

3. **Tour Booking Controller**
   - Trip lifecycle management
   - Custom quote handling
   - Itinerary management

4. **Hotel Booking Controller**
   - Room availability checks
   - Check-in/check-out processing
   - Guest management

---

## 🎨 Frontend API Services

**Location**: `frontend/src/services/api.js`

### Available APIs:

```javascript
// Food Booking
export const foodBookingAPI = {
  createBooking,
  getProviderBookings,
  updateStatus,
  cancelBooking,
  addReview
}

// Event Booking
export const eventBookingAPI = {
  createBooking,
  getManagerBookings,
  updateStatus,
  checkIn,
  cancelBooking
}

// Hotel Booking
export const hotelBookingAPI = {
  createBooking,
  getManagerBookings,
  updateStatus,
  checkIn,
  checkOut
}

// Tour Booking
export const tourBookingAPI = {
  createBooking,
  getGuideBookings,
  updateStatus,
  startTrip,
  completeTrip
}

// Provider Booking (Unified)
export const providerBookingAPI = {
  getProviderBookings,
  approveBooking,
  rejectBooking
}
```

---

## ✨ Recent Updates

### Event Manager Dashboard
- ✅ Added `ProviderOrdersTab` component import
- ✅ Added "Orders" tab button in navigation
- ✅ Implemented Orders tab content section
- 🎯 Now displays unified booking orders for event managers

### Hotel Manager Dashboard
- ✅ Added `ProviderOrdersTab` component import
- ✅ Added "Orders" tab button in navigation
- ✅ Implemented Orders tab content section
- 🎯 Now displays unified booking orders for hotel managers

### Food Package Booking Enhancement
- ✅ Added `package_id` population in `getProviderFoodOrders` endpoint
- ✅ Added `package_id` population in `getFoodOrderDetails` endpoint
- ✅ Added package information display in order details modal
- ✅ Added "📦 Package" badge in orders table for package orders
- 🎯 Food providers can now see which orders are from packages vs individual items

---

## 📋 Tab Structure

### Event Manager Dashboard Tabs:
1. **Bookings** - Legacy event bookings view
2. **Manage Events** - Create and manage events
3. **Tickets** - Manage event tickets
4. **Orders** - *NEW* - Unified booking orders
5. **Gallery** - Photo gallery management

### Hotel Manager Dashboard Tabs:
1. **Bookings** - Legacy hotel bookings view
2. **Rooms** - Manage hotel rooms
3. **Packages** - Manage hotel packages
4. **Calendar** - Booking calendar view
5. **Orders** - *NEW* - Unified booking orders
6. **Gallery** - Photo gallery management

### Tour Guide Dashboard Tabs:
1. **Bookings** - Tour booking management
2. **Packages** - Tour package management
3. **Gallery** - Photo gallery
4. **Itinerary** - Itinerary builder
5. **Orders** - Unified booking orders

### Food Provider Dashboard Tabs:
1. **Orders** - Food order management
2. **Menu** - Menu item management
3. **Packages** - Food package management
4. **Analytics** - Order analytics
5. **Gallery** - Photo gallery

---

## 🔐 Security & Authorization

- All booking endpoints require authentication
- Role-based access control ensures providers only see their own bookings
- Provider ID validation on all booking operations
- Secure status updates with proper authorization checks

---

## 📈 Status Workflow

### Food Bookings:
`pending → confirmed → preparing → ready → delivered`

### Event Bookings:
`pending → confirmed → checked_in → completed`

### Tour Bookings:
`pending → confirmed → in_progress → completed`

### Hotel Bookings:
`pending → approved → checked_in → checked_out`

---

## 🧪 Testing the System

### Test Food Booking:
1. Login as Tourist
2. Browse Food Providers
3. Add items to cart
4. Complete booking with delivery details
5. Login as Food Provider
6. Check "Orders" tab
7. Accept/reject and update status

### Test Event Booking:
1. Login as Tourist
2. Browse Events
3. Select event and tickets
4. Complete booking
5. Login as Event Manager
6. Check "Orders" tab
7. View and manage booking

### Test Tour Booking:
1. Login as Tourist
2. Browse Tour Packages
3. Book a tour
4. Login as Tour Guide
5. Check "Orders" tab
6. Approve and manage tour

### Test Hotel Booking:
1. Login as Tourist
2. Browse Hotels
3. Book a room
4. Login as Hotel Manager
5. Check "Orders" tab
6. Approve and manage booking

---

## 🎯 Summary

The system now has:
- ✅ **Separate database tables** for each booking type
- ✅ **Unified provider dashboard** with Orders tab
- ✅ **Role-based booking management**
- ✅ **Complete CRUD operations** for all booking types
- ✅ **Status tracking and workflows**
- ✅ **Search and filter functionality**
- ✅ **Real-time updates**

All provider dashboards (Food, Event, Tour, Hotel) now have a consistent "Orders" tab that displays and manages bookings specific to their service type.

---

## 📝 Next Steps (Optional Enhancements)

1. Add real-time notifications for new bookings
2. Implement email notifications for status updates
3. Add booking analytics and reports
4. Integrate payment gateway
5. Add review and rating system
6. Implement booking calendar view
7. Add export functionality for booking data

---

## 🐛 Troubleshooting

### Orders not showing in Orders tab?
- Verify user role is correct (food_provider, event_manager, tour_guide, hotel_manager)
- Check backend logs for API errors
- Verify database has bookings with correct provider_id

### Status update not working?
- Ensure proper authorization
- Check booking status workflow
- Verify API endpoint is correct

### Booking creation fails?
- Validate all required fields
- Check provider availability
- Verify authentication token

---

**Last Updated**: 2025-10-10
**Version**: 1.0.0
