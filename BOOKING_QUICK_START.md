# Booking System - Quick Start Guide

## What Has Been Implemented

### ✅ New Booking Modal Components
1. **TourBookingModal.jsx** - For tour bookings
2. **FoodBookingModal.jsx** - For food orders
3. **EventBookingModal.jsx** - For event tickets
4. **HotelBookingModal.jsx** - For hotel rooms
5. **EditTourBookingModal.jsx** - For editing tour bookings

### ✅ Fixed Tour Booking Issues
- **Fixed 400 Bad Request Error**: Tour booking controller now receives correct field names
- **Required Fields Added**: All mandatory fields (contact_name, contact_email, contact_phone, start_date, end_date) are now included
- **Date Validation**: Proper date format and validation

### ✅ Features Implemented
- Create bookings for all services (tours, food, events, hotels)
- Edit tour bookings (pending status only)
- Cancel/Delete bookings
- User authentication checks
- Role-based access control (tourists only)
- Form validation and error handling
- Toast notifications for feedback
- Pre-filled user information

## How to Use the New Components

### 1. In ToursBrowsePage (Already Integrated)
```jsx
import TourBookingModal from '../../components/Booking/TourBookingModal';

// In your component
{showBookingModal && selectedTour && (
  <TourBookingModal
    tour={selectedTour}
    onClose={() => setShowBookingModal(false)}
    onSuccess={(booking) => {
      toast.success('Tour booked successfully!');
      navigate('/tourist/dashboard');
    }}
  />
)}
```

### 2. To Add to FoodBrowsePage
```jsx
import FoodBookingModal from '../../components/Booking/FoodBookingModal';

const [showBookingModal, setShowBookingModal] = useState(false);
const [selectedFood, setSelectedFood] = useState(null);

const handleBookNow = (foodItem) => {
  if (!user) {
    toast.error('Please login to order food');
    navigate('/signin');
    return;
  }
  setSelectedFood(foodItem);
  setShowBookingModal(true);
};

// In JSX
<button onClick={() => handleBookNow(foodItem)}>
  Book Now
</button>

{showBookingModal && selectedFood && (
  <FoodBookingModal
    foodItem={selectedFood}
    onClose={() => setShowBookingModal(false)}
    onSuccess={(order) => {
      toast.success('Food ordered successfully!');
      navigate('/tourist/dashboard');
    }}
  />
)}
```

### 3. To Add to EventsBrowsePage
```jsx
import EventBookingModal from '../../components/Booking/EventBookingModal';

const [showBookingModal, setShowBookingModal] = useState(false);
const [selectedEvent, setSelectedEvent] = useState(null);

const handleBookNow = (event) => {
  if (!user) {
    toast.error('Please login to book events');
    navigate('/signin');
    return;
  }
  setSelectedEvent(event);
  setShowBookingModal(true);
};

// In JSX
<button onClick={() => handleBookNow(event)}>
  Book Now
</button>

{showBookingModal && selectedEvent && (
  <EventBookingModal
    event={selectedEvent}
    onClose={() => setShowBookingModal(false)}
    onSuccess={(booking) => {
      toast.success('Event booked successfully!');
      navigate('/tourist/dashboard');
    }}
  />
)}
```

### 4. To Add to HotelsBrowsePage
```jsx
import HotelBookingModal from '../../components/Booking/HotelBookingModal';

const [showBookingModal, setShowBookingModal] = useState(false);
const [selectedRoom, setSelectedRoom] = useState(null);

const handleBookNow = (room) => {
  if (!user) {
    toast.error('Please login to book hotels');
    navigate('/signin');
    return;
  }
  setSelectedRoom(room);
  setShowBookingModal(true);
};

// In JSX
<button onClick={() => handleBookNow(room)}>
  Book Now
</button>

{showBookingModal && selectedRoom && (
  <HotelBookingModal
    room={selectedRoom}
    onClose={() => setShowBookingModal(false)}
    onSuccess={(booking) => {
      toast.success('Hotel booked successfully!');
      navigate('/tourist/dashboard');
    }}
  />
)}
```

### 5. Edit Booking in Tourist Dashboard
```jsx
import EditTourBookingModal from '../../components/Booking/EditTourBookingModal';

const [showEditModal, setShowEditModal] = useState(false);
const [selectedBooking, setSelectedBooking] = useState(null);

const handleEditBooking = (booking) => {
  if (booking.status !== 'pending') {
    toast.error('Only pending bookings can be edited');
    return;
  }
  setSelectedBooking(booking);
  setShowEditModal(true);
};

// In JSX
<button onClick={() => handleEditBooking(booking)}>
  Edit
</button>

{showEditModal && selectedBooking && (
  <EditTourBookingModal
    booking={selectedBooking}
    onClose={() => setShowEditModal(false)}
    onSuccess={(updatedBooking) => {
      toast.success('Booking updated successfully!');
      // Refresh bookings list
      fetchBookings();
    }}
  />
)}
```

## API Field Requirements

### Tour Booking (POST /api/v1/tours/bookings)
**Required:**
- `tour_guide_id` - ID of the tour guide
- `destination` - Destination name
- `start_date` - Start date (YYYY-MM-DD)
- `end_date` - End date (YYYY-MM-DD)
- `contact_name` - Contact person name
- `contact_email` - Contact email
- `contact_phone` - Contact phone

**Optional:**
- `number_of_people` - Number of travelers (default: 1)
- `language_preference` - Preferred language (default: 'English')
- `special_requests` - Special requests text
- `dietary_requirements` - Array of dietary requirements
- `accessibility_requirements` - Array of accessibility needs
- `transportation_required` - Boolean
- `accommodation_required` - Boolean
- `meals_required` - Boolean

### Food Order (POST /api/v1/food/bookings)
**Required:**
- `food_provider_id` - ID of food provider
- `items` - Array of items with menu_item_id, quantity, price
- `delivery_date` - Delivery date (YYYY-MM-DD, minimum tomorrow)
- `delivery_time` - Delivery time (HH:MM)
- `delivery_address` - Object with street, city, state, zipCode, country
- `contact_name` - Contact name
- `contact_email` - Contact email
- `contact_phone` - Contact phone

**Optional:**
- `special_requests` - Special requests
- `dietary_restrictions` - Array of restrictions

### Event Booking (POST /api/v1/events/bookings/create)
**Required:**
- `event_id` - ID of the event
- `number_of_tickets` - Number of tickets
- `contact_name` - Contact name
- `contact_email` - Contact email
- `contact_phone` - Contact phone

**Optional:**
- `attendees` - Array of attendee objects (name, email, age, special_requirements)
- `special_requests` - Special requests
- `dietary_requirements` - Array of dietary requirements
- `accessibility_needs` - Array of accessibility needs

### Hotel Booking (POST /api/v1/hotels/bookings/create)
**Required:**
- `hotel_manager_id` - ID of hotel manager
- `rooms` - Array of room objects with room_id, number_of_rooms
- `check_in_date` - Check-in date (YYYY-MM-DD)
- `check_out_date` - Check-out date (YYYY-MM-DD)
- `contact_name` - Contact name
- `contact_email` - Contact email
- `contact_phone` - Contact phone

**Optional:**
- `number_of_guests` - Number of guests
- `guests` - Array of guest objects (name, age, special_requirements)
- `special_requests` - Special requests
- `room_preferences` - Array of preferences
- `early_checkin_requested` - Boolean (+$20)
- `late_checkout_requested` - Boolean (+$25)

## Cancellation (Delete) Booking

All booking types support cancellation:

```javascript
// Tour
await tourGuideBookingAPI.cancelBooking(bookingId, cancellationReason);

// Food
await foodBookingAPI.cancelBooking(orderId);

// Event
await eventBookingAPI.cancelBooking(bookingId);

// Hotel
await hotelBookingAPI.cancelBooking(bookingId);
```

**Cancellation Policies:**
- Tours: Can cancel 24+ hours before start
- Food: Can cancel if pending or confirmed
- Events: Can cancel 24+ hours before event
- Hotels: Can cancel 24+ hours before check-in

## Testing the Implementation

### 1. Test Tour Booking
1. Navigate to `/browse/tours`
2. Click "Book This Tour" on any tour
3. Fill in all required fields
4. Submit booking
5. Should see success message and redirect to dashboard

### 2. Test Edit Booking
1. Go to Tourist Dashboard
2. Find a pending tour booking
3. Click "Edit"
4. Modify any fields
5. Submit changes
6. Verify old booking is cancelled and new one is created

### 3. Test Cancel Booking
1. Go to Tourist Dashboard
2. Find any booking
3. Click "Cancel"
4. Confirm cancellation
5. Verify booking status changes to "cancelled"

## Common Issues and Solutions

### Issue: 400 Bad Request on Tour Booking
**Solution**: Ensure all required fields are included:
- start_date and end_date (not tour_date)
- contact_name, contact_email, contact_phone
- tour_guide_id (not guide.id)
- destination

### Issue: User not authenticated
**Solution**: Add authentication check:
```javascript
if (!user) {
  toast.error('Please login to book');
  navigate('/signin');
  return;
}
```

### Issue: Wrong role trying to book
**Solution**: Add role check:
```javascript
if (user.primary_role !== 'tourist') {
  toast.error('Only tourists can book services');
  return;
}
```

### Issue: Modal not showing
**Solution**: Ensure you have:
1. useState for showModal and selectedItem
2. Modal component imported
3. Conditional rendering: `{showModal && selectedItem && <Modal ... />}`

## File Locations

```
frontend/src/components/Booking/
├── TourBookingModal.jsx          # Tour booking modal
├── FoodBookingModal.jsx          # Food order modal
├── EventBookingModal.jsx         # Event booking modal
├── HotelBookingModal.jsx         # Hotel booking modal
└── EditTourBookingModal.jsx      # Edit tour booking modal

frontend/src/pages/Browse/
├── ToursBrowsePage.jsx           # ✅ Updated with TourBookingModal
├── FoodBrowsePage.jsx            # ⚠️ Needs FoodBookingModal integration
├── EventsBrowsePage.jsx          # ⚠️ Needs EventBookingModal integration
└── HotelsBrowsePage.jsx          # ⚠️ Needs HotelBookingModal integration
```

## Next Steps

1. **Integrate remaining modals**: Add FoodBookingModal, EventBookingModal, and HotelBookingModal to their respective browse pages
2. **Test all booking flows**: Ensure all create, edit, and cancel operations work
3. **Add payment integration**: Implement payment processing before booking confirmation
4. **Enhance UX**: Add loading states, better error messages, and success animations

## Support

For issues or questions:
1. Check the `BOOKING_IMPLEMENTATION_SUMMARY.md` for detailed documentation
2. Review the modal component code for implementation details
3. Check browser console for error messages
4. Verify API endpoints are working correctly
