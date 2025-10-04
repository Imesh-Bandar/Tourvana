# Booking Flow Verification Guide

## Overview
This guide explains how bookings flow from the frontend form submission to appearing in provider dashboards.

## Booking Flow Process

### 1. Frontend Booking Submission
**Location**: `frontend/src/pages/Providers/ProviderProfilePage.jsx`

When a tourist clicks "Confirm Booking" on a provider's profile page:

1. **Form Data Collection**: The booking form collects provider-specific data
2. **Data Structure Preparation**: Based on provider type, different data structures are prepared:

#### Food Provider Booking
```javascript
{
  provider_id: providerId,
  items: [{
    menu_item_id: selectedService.id,
    quantity: bookingForm.quantity,
    special_instructions: bookingForm.special_requests
  }],
  service_type: 'delivery',
  delivery_address: bookingForm.delivery_address,
  delivery_time: bookingForm.service_time,
  contact_name: user.name,
  contact_email: user.email,
  contact_phone: bookingForm.contact_phone,
  special_requests: bookingForm.special_requests,
  booking_date: new Date().toISOString().split('T')[0]
}
```

#### Tour Guide Booking
```javascript
{
  tour_guide_id: providerId,
  destination: selectedService.name,
  tour_date: bookingForm.service_date,
  number_of_people: bookingForm.guest_count,
  contact_name: user.name,
  contact_email: user.email,
  contact_phone: bookingForm.contact_phone,
  special_requests: bookingForm.special_requests,
  language_preference: 'English',
  booking_type: 'custom'
}
```

#### Event Manager Booking
```javascript
{
  event_id: selectedService.id,
  number_of_tickets: bookingForm.quantity,
  contact_name: user.name,
  contact_email: user.email,
  contact_phone: bookingForm.contact_phone,
  special_requests: bookingForm.special_requests,
  ticket_type: 'standard'
}
```

#### Hotel Manager Booking
```javascript
{
  hotel_manager_id: providerId,
  booking_type: 'room',
  rooms: [{
    room_id: selectedService.id,
    quantity: 1
  }],
  check_in_date: bookingForm.check_in_date,
  check_out_date: bookingForm.check_out_date,
  number_of_guests: bookingForm.guest_count,
  number_of_adults: bookingForm.guest_count,
  number_of_children: 0,
  primary_guest: {
    name: user.name,
    email: user.email,
    phone: bookingForm.contact_phone
  },
  special_requests: bookingForm.special_requests
}
```

### 2. API Call to Backend
**Location**: `frontend/src/services/api.js`

The frontend makes API calls to specific endpoints:
- Food: `POST /api/v1/food-bookings`
- Tours: `POST /api/v1/tours/bookings`
- Events: `POST /api/v1/event-bookings`
- Hotels: `POST /api/v1/hotel-bookings`

### 3. Backend Processing
**Location**: Various controllers in `backend/src/controller/`

Each booking controller:
1. **Validates Authentication**: Ensures user is logged in and is a tourist
2. **Validates Provider**: Ensures the provider exists and is active
3. **Validates Data**: Checks required fields and data integrity
4. **Creates Database Record**: Saves booking to respective collection
5. **Sends Notifications**: Emails provider about new booking
6. **Returns Response**: Confirms booking creation to frontend

### 4. Database Storage
**Location**: Various models in `backend/src/models/Booking/`

Bookings are stored in MongoDB collections:
- `foodbookings` - Food provider bookings
- `tourbookings` - Tour guide bookings
- `eventbookings` - Event manager bookings
- `hotelroombookings` - Hotel manager bookings

### 5. Provider Dashboard Display
**Location**: Various dashboard pages in `frontend/src/pages/`

Each provider dashboard fetches bookings using specific API endpoints:

#### Food Provider Dashboard
- **File**: `frontend/src/pages/FoodProvider/FoodProviderDashboard.jsx`
- **API Call**: `foodBookingAPI.getProviderBookings()`
- **Endpoint**: `GET /api/v1/food-bookings/provider`

#### Tour Guide Dashboard
- **File**: `frontend/src/pages/TourGuide/TourGuideDashboard.jsx`
- **API Call**: `api.get('/tours/bookings/guide')`
- **Endpoint**: `GET /api/v1/tours/bookings/guide`

#### Event Manager Dashboard
- **File**: `frontend/src/pages/EventManager/EventManagerDashboard.jsx`
- **API Call**: `eventBookingAPI.getManagerBookings()`
- **Endpoint**: `GET /api/v1/event-bookings/manager`

#### Hotel Manager Dashboard
- **File**: `frontend/src/pages/HotelManager/HotelManagerDashboard.jsx`
- **API Call**: `hotelBookingAPI.getManagerBookings()`
- **Endpoint**: `GET /api/v1/hotel-bookings/manager`

## Verification Steps

### 1. Test Booking Creation
1. **Login as Tourist**: Use a tourist account
2. **Browse Providers**: Go to provider profile pages
3. **Submit Booking**: Fill out and submit booking form
4. **Check Success Message**: Should see "Booking successful!" alert
5. **Navigate to Dashboard**: Should redirect to tourist dashboard

### 2. Verify Provider Dashboard
1. **Login as Provider**: Use provider account (same type as booking)
2. **Go to Dashboard**: Navigate to provider-specific dashboard
3. **Check Bookings Tab**: Should see new booking in orders/bookings tab
4. **Verify Details**: Booking details should match submitted form

### 3. Database Verification
1. **Check MongoDB**: Connect to database
2. **Query Collections**: Look for new records in booking collections
3. **Verify Data**: Ensure all fields are properly saved

## Common Issues and Solutions

### Issue 1: "Unsupported provider type" Error
**Cause**: Provider role field mismatch
**Solution**: Ensure `provider.role` is used instead of `provider.primary_role`

### Issue 2: Booking Not Appearing in Dashboard
**Cause**: API endpoint mismatch or authentication issues
**Solution**: 
- Check API endpoint URLs in services/api.js
- Verify authentication tokens
- Check backend route configuration

### Issue 3: Invalid Data Format
**Cause**: Backend expects different data structure
**Solution**: 
- Check backend controller expected fields
- Update frontend data preparation
- Ensure field names match exactly

### Issue 4: Authentication Errors
**Cause**: Token issues or role restrictions
**Solution**:
- Check JWT token validity
- Verify user role permissions
- Check middleware configuration

## Testing Checklist

- [ ] Food provider booking creates record and appears in Food Provider Dashboard
- [ ] Tour guide booking creates record and appears in Tour Guide Dashboard  
- [ ] Event manager booking creates record and appears in Event Manager Dashboard
- [ ] Hotel manager booking creates record and appears in Hotel Manager Dashboard
- [ ] Tourist can see all their bookings in Tourist Dashboard
- [ ] Email notifications are sent to providers
- [ ] Booking status can be updated by providers
- [ ] Error handling works for invalid data
- [ ] Authentication is properly enforced

## API Endpoints Summary

### Booking Creation
- `POST /api/v1/food-bookings` - Create food booking
- `POST /api/v1/tours/bookings` - Create tour booking
- `POST /api/v1/event-bookings` - Create event booking
- `POST /api/v1/hotel-bookings` - Create hotel booking

### Provider Dashboard Data
- `GET /api/v1/food-bookings/provider` - Get food provider bookings
- `GET /api/v1/tours/bookings/guide` - Get tour guide bookings
- `GET /api/v1/event-bookings/manager` - Get event manager bookings
- `GET /api/v1/hotel-bookings/manager` - Get hotel manager bookings

### Tourist Dashboard Data
- `GET /api/v1/food-bookings/tourist` - Get tourist food bookings
- `GET /api/v1/tours/bookings/tourist` - Get tourist tour bookings
- `GET /api/v1/event-bookings/tourist` - Get tourist event bookings
- `GET /api/v1/hotel-bookings/tourist` - Get tourist hotel bookings

## Success Indicators

1. **Frontend**: Booking form submits successfully with success message
2. **Backend**: Database records are created with correct data
3. **Provider Dashboard**: New bookings appear in provider's orders/bookings tab
4. **Tourist Dashboard**: Bookings appear in tourist's booking history
5. **Notifications**: Email notifications sent to providers
6. **Status Updates**: Providers can update booking status
7. **Error Handling**: Proper error messages for invalid submissions