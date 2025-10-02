# User Stories Implementation Guide

This document provides a quick reference for the specific user stories requested.

---

## 🎫 As a Tourist - Browse and Book Events

### User Story
> "As a tourist, I need to show public events and book them with search and filter capabilities"

### Implementation ✅

**Page:** `/browse/events`

**Features:**
1. **Public Access** - No login required to browse
2. **Search Bar** - Search events by name/description
3. **Filters:**
   - Location filter
   - Event type (concert, conference, workshop, festival, sports, exhibition)
   - Date range (from/to)
   - Price range ($, $$, $$$)
   - Minimum rating (3+, 4+, 5+)

4. **Event Display:**
   - Event name and description
   - Event date and time
   - Location
   - Ticket price
   - Event type badge
   - Organizer name

5. **Booking:**
   - Click "Book Now" on any event
   - Booking modal opens with:
     - Event details
     - Number of tickets selector
     - Special requests field
     - Total price calculation
   - Submit booking (requires login)
   - Redirects to `/tourist/bookings` after booking

**Code Example:**
```javascript
// Browse events
GET /browse/events

// Filter events
- By location: Enter city/country in location field
- By type: Select from dropdown
- By date: Use date pickers
- By price: Click $, $$, or $$$
- By rating: Click 3+, 4+, or 5+

// Book event
1. Click "Book Now"
2. Enter number of tickets
3. Add special requests (optional)
4. Click "Confirm Booking"
```

**API Used:**
- `api.publicEvents.getAllEvents(params)` - Fetch events
- `api.eventBooking.createBooking(bookingData)` - Create booking

---

## 🏨 As a Tourist - Browse and Book Hotels

### User Story
> "As a tourist, I need to show public hotel rooms and book them with search and filter capabilities"

### Implementation ✅

**Page:** `/browse/hotels`

**Features:**
1. **Public Access** - No login required to browse
2. **Search Bar** - Search hotels/rooms by name
3. **Filters:**
   - Location filter
   - Check-in date
   - Check-out date
   - Room type (single, double, suite, deluxe, family)
   - Number of guests
   - Price range ($, $$, $$$)
   - Minimum rating (3+, 4+, 5+)

4. **Room Display:**
   - Hotel name
   - Room type and number
   - Location
   - Maximum occupancy
   - Amenities (first 3 shown)
   - Price per night
   - Rating

5. **Booking:**
   - Click "Book Now" on any room
   - Booking modal opens with:
     - Room details
     - Check-in/check-out date pickers
     - Number of guests selector
     - Number of rooms selector
     - Special requests field
     - Night calculation
     - Total price calculation
     - Booking summary
   - Submit booking (requires login)
   - Redirects to `/tourist/bookings` after booking

**Code Example:**
```javascript
// Browse hotels
GET /browse/hotels

// Filter hotels/rooms
- By location: Enter city/country in location field
- By dates: Select check-in and check-out dates
- By room type: Select from dropdown
- By guests: Enter number of guests
- By price: Click $, $$, or $$$
- By rating: Click 3+, 4+, or 5+

// Book room
1. Click "Book Now"
2. Select check-in/check-out dates
3. Enter number of guests
4. Enter number of rooms
5. Add special requests (optional)
6. Review booking summary
7. Click "Confirm Booking"
```

**API Used:**
- `api.publicHotels.getAllHotels(params)` - Fetch hotels
- `api.hotelBooking.createBooking(bookingData)` - Create booking

---

## 📊 As a Tourist - View All Bookings

### User Story
> "As a tourist, I need to view all my bookings in one place"

### Implementation ✅

**Page:** `/tourist/bookings`

**Features:**
1. **Unified Dashboard** - All booking types in one view
2. **Statistics Cards:**
   - Total bookings by type
   - Booking status counts

3. **Filters:**
   - Filter by booking type (All, Tours, Events, Food, Hotels)
   - Filter by status (All, Pending, Confirmed, Completed, Cancelled)
   - Search by booking number or location

4. **Booking List:**
   - Booking ID/number
   - Service name
   - Booking date
   - Status badge
   - Total amount
   - Quick actions (View Details, Cancel)

**Code Example:**
```javascript
// View all bookings
GET /tourist/bookings

// Filter bookings
- Click tab: All | Tours | Events | Food | Hotels
- Select status: All | Pending | Confirmed | Completed | Cancelled
- Search: Enter booking number or location

// Actions
- View Details: Click eye icon
- Cancel: Click cancel button (for pending bookings)
```

**API Used:**
- `api.eventBooking.getTouristBookings()` - Get event bookings
- `api.hotelBooking.getTouristBookings()` - Get hotel bookings
- `api.tourGuideBooking.getTouristBookings()` - Get tour bookings
- `api.foodBooking.getTouristBookings()` - Get food bookings

---

## 🎤 As an Event Manager - Manage Events

### User Story
> "As an event manager, I need to show and manage my events"

### Implementation ✅

**Page:** `/event-manager/dashboard`

**Features:**
1. **Dashboard Tabs:**
   - Bookings - View and manage event bookings
   - Events - Create and manage events

2. **Bookings Management:**
   - View all bookings for your events
   - Filter by status (All, Pending, Confirmed, Checked-in, Completed, Cancelled)
   - Search by tourist name or booking number
   - Statistics cards (total, pending, confirmed, revenue)
   - Actions:
     - Accept booking (pending → confirmed)
     - Reject booking (pending → rejected)
     - Check-in attendee (confirmed → checked_in)
     - View details
   - Download reports (PDF)

3. **Events Management:**
   - View all your events
   - Create new events
   - Edit existing events
   - Delete events
   - View event statistics

**Code Example:**
```javascript
// Access dashboard
GET /event-manager/dashboard

// View bookings
- Click "Bookings" tab
- Filter by status
- Search by tourist name
- Accept/Reject pending bookings
- Check-in attendees at event time

// Manage events
- Click "Events" tab
- Click "Create Event" button
- Fill in event details
- Click "Save"
- Edit/Delete existing events
- View statistics per event

// Download report
- Click "Download Report" button
- PDF report opens in new tab
```

**API Used:**
- `api.eventManagement.getMyEvents()` - Get manager's events
- `api.eventManagement.createEvent(data)` - Create event
- `api.eventManagement.updateEvent(id, data)` - Update event
- `api.eventManagement.deleteEvent(id)` - Delete event
- `api.eventBooking.getManagerBookings()` - Get bookings
- `api.eventBooking.updateStatus(id, data)` - Update booking
- `api.eventBooking.checkIn(id)` - Check-in attendee

---

## 🏨 As a Hotel Manager - Manage Hotels

### User Story
> "As a hotel manager, I need to show and manage my hotel rooms"

### Implementation ✅

**Page:** `/hotel-manager/dashboard`

**Features:**
1. **Dashboard Tabs:**
   - Bookings - View and manage hotel bookings
   - Rooms - Create and manage rooms
   - Packages - Manage room packages

2. **Bookings Management:**
   - View all bookings for your hotel
   - Filter by status (All, Pending, Confirmed, Checked-in, Checked-out, Cancelled)
   - Search by guest name or booking number
   - Statistics cards (total, pending, confirmed, checked-in, revenue)
   - Actions:
     - Accept booking (pending → confirmed)
     - Reject booking (pending → rejected)
     - Check-in guest (confirmed → checked_in)
     - Check-out guest (checked_in → checked_out, with extra charges)
     - View details
   - Download reports (PDF)

3. **Rooms Management:**
   - View all your rooms
   - Create new rooms
   - Edit existing rooms
   - Delete rooms
   - View room availability

**Code Example:**
```javascript
// Access dashboard
GET /hotel-manager/dashboard

// View bookings
- Click "Bookings" tab
- Filter by status
- Search by guest name
- Accept/Reject pending bookings
- Check-in guests on arrival
- Check-out guests on departure (add extra charges if needed)

// Manage rooms
- Click "Rooms" tab
- Click "Add Room" button
- Fill in room details:
  - Room type
  - Room number
  - Price per night
  - Capacity
  - Amenities
- Click "Save"
- Edit/Delete existing rooms
- Toggle availability

// Download report
- Click "Download Report" button
- PDF report opens in new tab
```

**API Used:**
- `api.roomManagement.getMyRooms()` - Get manager's rooms
- `api.roomManagement.createRoom(data)` - Create room
- `api.roomManagement.updateRoom(id, data)` - Update room
- `api.roomManagement.deleteRoom(id)` - Delete room
- `api.hotelBooking.getManagerBookings()` - Get bookings
- `api.hotelBooking.updateStatus(id, data)` - Update booking
- `api.hotelBooking.checkIn(id)` - Check-in guest
- `api.hotelBooking.checkOut(id, data)` - Check-out guest

---

## 🎯 Quick Navigation

### For Tourists:
- Browse Events: `/browse/events`
- Browse Hotels: `/browse/hotels`
- My Bookings: `/tourist/bookings`
- Browse Food: `/browse/food`
- Browse Tours: `/browse/tours`

### For Event Managers:
- Dashboard: `/event-manager/dashboard`
- Profile: `/event-manager/profile`
- Reports: `/provider/reports`

### For Hotel Managers:
- Dashboard: `/hotel-manager/dashboard`
- Profile: `/hotel-manager/profile`
- Reports: `/provider/reports`

---

## 📋 Booking Status Flow

### Event Booking Flow:
```
Pending → Confirmed → Checked-in → Completed
         ↓
      Rejected

Cancellable at: Pending, Confirmed
```

### Hotel Booking Flow:
```
Pending → Confirmed → Checked-in → Checked-out
         ↓
      Rejected

Cancellable at: Pending, Confirmed
```

---

## ✅ Summary

All requested user stories have been implemented:

1. ✅ **Tourist - Browse Events**: Public events browsing with search & filters + booking
2. ✅ **Tourist - Browse Hotels**: Public hotels/rooms browsing with search & filters + booking
3. ✅ **Tourist - View Bookings**: Unified booking dashboard showing all bookings
4. ✅ **Event Manager - Manage Events**: Dashboard to create/edit/delete events and manage bookings
5. ✅ **Hotel Manager - Manage Rooms**: Dashboard to create/edit/delete rooms and manage bookings

All features include:
- ✅ Search functionality
- ✅ Advanced filtering
- ✅ Booking creation
- ✅ Status management
- ✅ Responsive UI
- ✅ Error handling
- ✅ Loading states

**Status: 100% Complete** 🎉

---

**Last Updated:** October 2, 2025
