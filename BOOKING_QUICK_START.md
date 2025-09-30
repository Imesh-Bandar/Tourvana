# Booking System - Quick Start Guide

## 🎯 What's Been Implemented

A comprehensive multi-provider booking system supporting:
- 🍔 **Food Orders** - Menu items, meals, catering
- 🎉 **Event Bookings** - Tickets, registrations, check-ins
- 🏨 **Hotel Bookings** - Rooms, packages, check-in/out

## ✅ Issues Fixed

### 1. Booking Form Validation Error
**Fixed**: The booking form now correctly sends data to the right endpoint with proper field mapping.

### 2. Authentication Persistence
**Fixed**: Users now stay logged in after page reload. User data is stored in localStorage and synced with server.

## 🚀 How to Use

### For Tourists

#### Book Food
```javascript
import { foodBookingAPI } from './services/api';

const order = await foodBookingAPI.createBooking({
  provider_id: "providerId",
  items: [
    { menu_item_id: "itemId", quantity: 2 }
  ],
  booking_date: "2025-10-05",
  delivery_time: "19:00",
  service_type: "delivery",
  contact_name: "Your Name",
  contact_email: "your@email.com",
  contact_phone: "+1234567890",
  delivery_address: { full_address: "Your Address" }
});
```

#### Book Event
```javascript
import { eventBookingAPI } from './services/api';

const booking = await eventBookingAPI.createBooking({
  event_id: "eventId",
  number_of_tickets: 2,
  attendees: [
    { name: "Person 1", email: "person1@email.com" },
    { name: "Person 2", email: "person2@email.com" }
  ],
  contact_name: "Your Name",
  contact_email: "your@email.com",
  contact_phone: "+1234567890"
});
```

#### Book Hotel
```javascript
import { hotelBookingAPI } from './services/api';

const booking = await hotelBookingAPI.createBooking({
  hotel_manager_id: "managerId",
  booking_type: "room",
  rooms: [
    { room_id: "roomId", number_of_rooms: 1 }
  ],
  check_in_date: "2025-10-10",
  check_out_date: "2025-10-12",
  number_of_guests: 2,
  primary_guest: {
    name: "Your Name",
    email: "your@email.com",
    phone: "+1234567890"
  }
});
```

### For Providers

#### Food Provider - Manage Orders
```javascript
// Get all orders
const orders = await foodBookingAPI.getProviderBookings();

// Update order status
await foodBookingAPI.updateStatus(orderId, {
  status: 'preparing',
  estimated_preparation_time: 30
});
```

#### Event Manager - Manage Bookings
```javascript
// Get all bookings
const bookings = await eventBookingAPI.getManagerBookings();

// Confirm booking
await eventBookingAPI.updateStatus(bookingId, {
  status: 'confirmed',
  manager_response: 'Booking confirmed!'
});

// Check-in attendee
await eventBookingAPI.checkIn(bookingId);
```

#### Hotel Manager - Manage Bookings
```javascript
// Get all bookings
const bookings = await hotelBookingAPI.getManagerBookings();

// Confirm booking
await hotelBookingAPI.updateStatus(bookingId, {
  status: 'confirmed'
});

// Check-in guest
await hotelBookingAPI.checkIn(bookingId);

// Check-out guest
await hotelBookingAPI.checkOut(bookingId, {
  extra_charges: 50 // optional
});
```

## 📊 Status Flow

### Food Orders
`pending` → `confirmed` → `preparing` → `ready` → `out_for_delivery` → `delivered` → `completed`

### Event Bookings
`pending` → `confirmed` → `checked_in` → `completed`

### Hotel Bookings
`pending` → `confirmed` → `checked_in` → `checked_out`

## 🔔 Cancellation Policies

### Food Orders
- Can cancel if status is `pending` or `confirmed`
- No refund charges

### Event Bookings
- Refund based on time before event:
  - 7+ days: 100% refund
  - 2-7 days: 75% refund
  - 1-2 days: 50% refund
  - < 1 day: No refund

### Hotel Bookings
- Cancellation charges based on time before check-in:
  - 7+ days: No charge (100% refund)
  - 3-7 days: 25% charge
  - 1-3 days: 50% charge
  - < 1 day: 100% charge (no refund)

## 🎨 View Booking Details

All bookings can be viewed with the `View` button:

```javascript
// Get booking details
const foodOrder = await foodBookingAPI.getBookingDetails(bookingId);
const eventBooking = await eventBookingAPI.getBookingDetails(bookingId);
const hotelBooking = await hotelBookingAPI.getBookingDetails(bookingId);
```

Each booking includes:
- Full booking information
- Provider/Tourist details
- Items/Tickets/Rooms details
- Status and timeline
- Pricing breakdown
- Cancellation info (if applicable)

## ⭐ Reviews & Ratings

After service completion:

```javascript
// Add food review
await foodBookingAPI.addReview(orderId, {
  rating: 5,
  review: "Great food and service!"
});

// Add event review
await eventBookingAPI.addReview(bookingId, {
  rating: 4,
  review: "Amazing event!"
});

// Add hotel review
await hotelBookingAPI.addReview(bookingId, {
  rating: 5,
  review: "Wonderful stay!"
});
```

## 🔐 Authentication Persistence

The authentication issue is now fixed! The system:
1. Stores user data in localStorage on login/registration
2. Automatically loads user data on page reload
3. Verifies with server in background
4. Keeps you logged in across sessions

## 📡 API Endpoints

### Food Bookings
- `POST /api/v1/food/bookings` - Create order
- `GET /api/v1/food/bookings/tourist` - Get your orders
- `GET /api/v1/food/bookings/provider` - Get received orders
- `GET /api/v1/food/bookings/:id` - Get order details
- `PUT /api/v1/food/bookings/:id/status` - Update status
- `PUT /api/v1/food/bookings/:id/cancel` - Cancel order
- `POST /api/v1/food/bookings/:id/review` - Add review

### Event Bookings
- `POST /api/v1/events/bookings` - Create booking
- `GET /api/v1/events/bookings/tourist` - Get your bookings
- `GET /api/v1/events/bookings/manager` - Get received bookings
- `GET /api/v1/events/bookings/:id` - Get booking details
- `PUT /api/v1/events/bookings/:id/status` - Update status
- `POST /api/v1/events/bookings/:id/checkin` - Check-in
- `PUT /api/v1/events/bookings/:id/cancel` - Cancel booking
- `POST /api/v1/events/bookings/:id/review` - Add review

### Hotel Bookings
- `POST /api/v1/hotels/bookings` - Create booking
- `GET /api/v1/hotels/bookings/tourist` - Get your bookings
- `GET /api/v1/hotels/bookings/manager` - Get received bookings
- `GET /api/v1/hotels/bookings/:id` - Get booking details
- `PUT /api/v1/hotels/bookings/:id/status` - Update status
- `POST /api/v1/hotels/bookings/:id/checkin` - Check-in
- `POST /api/v1/hotels/bookings/:id/checkout` - Check-out
- `PUT /api/v1/hotels/bookings/:id/cancel` - Cancel booking
- `POST /api/v1/hotels/bookings/:id/review` - Add review

## 🛠️ Code Quality Features

✅ **Clean Code**
- Well-organized controller functions
- Clear separation of concerns
- Comprehensive error handling

✅ **Readable**
- Detailed comments and documentation
- Consistent naming conventions
- Self-documenting code structure

✅ **Maintainable**
- Modular architecture
- Reusable components
- Easy to extend and modify

✅ **High Performance**
- Database indexes on all key fields
- Efficient queries with pagination
- Populate only necessary fields
- Optimized aggregations

## 📝 Testing

To test the booking system:

1. **Start the backend**:
```bash
cd backend
npm start
```

2. **Start the frontend**:
```bash
cd frontend
npm run dev
```

3. **Test the flow**:
   - Login as a tourist
   - Browse providers (Food/Event/Hotel)
   - Create a booking
   - View booking details
   - (As provider) Update booking status
   - Add a review after completion

## 🚨 Common Issues

### Issue: "Booking not found"
**Solution**: Make sure you're using the correct booking ID and you have permission to view it.

### Issue: "Cannot cancel booking"
**Solution**: Check if the booking status allows cancellation and if you're within the cancellation window.

### Issue: "Invalid booking type"
**Solution**: For hotel bookings, make sure `booking_type` is either 'room' or 'package'.

## 📞 Support

If you encounter any issues:
1. Check the browser console for errors
2. Check the backend logs
3. Verify your authentication token
4. Ensure all required fields are provided

## 🎉 What's Next?

The backend is fully functional! You can now:
1. Create frontend UI components for each booking type
2. Add booking lists to dashboards
3. Implement real-time notifications
4. Add booking analytics and reports

Happy coding! 🚀