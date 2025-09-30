# Provider Booking System - Quick Start Guide

## Setup Instructions

### 1. Backend Setup

The backend has been configured with all necessary routes and models. No additional setup is required if you already have MongoDB running.

**New Routes Added:**
- `/api/v1/provider-bookings` - Provider booking management
- `/api/v1/notifications` - Notification system

### 2. Start the Backend

```bash
cd /workspace/backend
npm install  # If you haven't already
node server.js
```

The server will start at `http://localhost:8085`

### 3. Start the Frontend

```bash
cd /workspace/frontend
npm install  # If you haven't already
npm run dev
```

The frontend will start at `http://localhost:5173` (or your configured port)

---

## User Journey

### As a Tourist

#### 1. Browse Providers
- Go to Home page (`/home`)
- Click on any category card (Food & Dining, Tours & Guides, Events, Hotels)
- Or click "View All" button for a category
- You'll be redirected to `/providers?type=<category>`

#### 2. Search and Filter
- Use the search bar to find specific providers
- Enter a location to filter by area
- Click "Filters" to access advanced options:
  - Minimum rating (3+, 4+, 5+)
  - Price range (low, medium, high)
  - Sort by rating, newest, or name

#### 3. View Provider Details
- Click on any provider card
- See comprehensive information:
  - Profile and verification status
  - Ratings and reviews
  - Specializations/services
  - Contact information
  - Pricing (for tour guides)

#### 4. Create a Booking
- Click "Book Now" button on provider details page
- Fill out the booking form:
  - Contact information (name, email, phone)
  - Booking date and number of people
  - Time (if applicable)
  - Location/meeting point
  - Provider-specific details
  - Special requests
- Submit the booking request

#### 5. Manage Your Bookings
- Go to your dashboard (`/tourist/dashboard`)
- Click on "My Bookings" tab
- View all your bookings with status
- Filter by status (pending, approved, rejected, etc.)
- Cancel bookings if needed
- View provider responses

### As a Provider (Tour Guide, Food Provider, Event Manager, Hotel Manager)

#### 1. View Booking Requests
- Go to your dashboard (e.g., `/tour_guide/dashboard`)
- Click on "Bookings & Orders" tab
- See booking statistics at the top
- View all incoming booking requests

#### 2. Review Booking Details
- Click on any booking to see full details:
  - Tourist contact information
  - Booking date and time
  - Number of people
  - Special requests
  - Service-specific details

#### 3. Approve or Reject Bookings
- For pending bookings:
  - Click "Approve" to accept
    - Add a custom message
    - Set final price (optional)
    - Click "Confirm Approval"
  - Click "Reject" to decline
    - Add reason for rejection
    - Click "Confirm Rejection"

#### 4. Track All Bookings
- Use status filters to view:
  - All bookings
  - Pending requests
  - Approved bookings
  - Rejected bookings
  - Cancelled bookings
  - Completed bookings

---

## Testing the Feature

### Test Scenario 1: Complete Booking Flow

1. **Setup:**
   - Create a tourist account
   - Create a tour guide account (or any provider)

2. **As Tourist:**
   - Login as tourist
   - Browse providers at `/providers?type=tour_guide`
   - Click on a tour guide
   - Click "Book Now"
   - Fill out booking form
   - Submit booking

3. **As Provider:**
   - Login as tour guide
   - Go to dashboard
   - Click "Bookings & Orders" tab
   - See the new booking request with "pending" status
   - Click "Approve"
   - Add message: "Looking forward to the tour!"
   - Set final price
   - Submit

4. **As Tourist (again):**
   - Go back to tourist dashboard
   - Click "My Bookings"
   - See booking status changed to "approved"
   - See provider's response message

### Test Scenario 2: Search and Filter

1. **Navigate to provider listing:**
   - Go to `/providers?type=food_provider`

2. **Test Search:**
   - Type provider name in search bar
   - See filtered results

3. **Test Location Filter:**
   - Enter a city name
   - See providers in that location

4. **Test Rating Filter:**
   - Click "Filters"
   - Select "4+ rating"
   - See only highly-rated providers

5. **Test Price Range:**
   - Select "$" (low price range)
   - See budget-friendly providers

### Test Scenario 3: Booking Cancellation

1. **As Tourist:**
   - Go to "My Bookings"
   - Find a pending or approved booking
   - Click "Cancel Booking"
   - Confirm cancellation

2. **As Provider:**
   - Go to "Bookings & Orders"
   - See booking status changed to "cancelled"

---

## API Testing with cURL

### Create a Booking
```bash
curl -X POST http://localhost:8085/api/v1/provider-bookings \
  -H "Authorization: Bearer YOUR_TOURIST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider_id": "PROVIDER_ID",
    "provider_type": "tour_guide",
    "booking_date": "2024-02-01",
    "start_time": "09:00",
    "end_time": "17:00",
    "number_of_people": 4,
    "contact_name": "John Doe",
    "contact_email": "john@example.com",
    "contact_phone": "+1234567890",
    "location": "City Center",
    "special_requests": "Need English speaking guide"
  }'
```

### Get Tourist Bookings
```bash
curl http://localhost:8085/api/v1/provider-bookings/tourist/my-bookings \
  -H "Authorization: Bearer YOUR_TOURIST_TOKEN"
```

### Approve a Booking
```bash
curl -X PUT http://localhost:8085/api/v1/provider-bookings/BOOKING_ID/approve \
  -H "Authorization: Bearer YOUR_PROVIDER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "provider_response": "Confirmed! See you soon.",
    "final_price": 150
  }'
```

### Get Provider Bookings
```bash
curl http://localhost:8085/api/v1/provider-bookings/provider/my-bookings \
  -H "Authorization: Bearer YOUR_PROVIDER_TOKEN"
```

### Get Booking Statistics
```bash
curl http://localhost:8085/api/v1/provider-bookings/provider/stats \
  -H "Authorization: Bearer YOUR_PROVIDER_TOKEN"
```

---

## Common Issues & Solutions

### Issue 1: "Provider not found" error
**Solution:** Make sure you're using the correct provider ID from the database.

### Issue 2: "Unauthorized" error
**Solution:** Ensure you're logged in and your JWT token is valid and included in the Authorization header.

### Issue 3: Bookings not showing up
**Solution:** Check that:
- You're logged in as the correct user
- The booking was created successfully (check API response)
- You're on the correct tab (Profile vs Bookings)

### Issue 4: Can't approve/reject booking
**Solution:** 
- Only providers can approve/reject bookings
- Only bookings with "pending" status can be approved/rejected
- Ensure you're the provider for that booking

### Issue 5: Navigation not working
**Solution:**
- Check that all routes are properly configured in App.jsx
- Clear browser cache and reload
- Check browser console for errors

---

## Key Features Summary

### ✅ Provider Discovery
- Category-based browsing
- Search functionality
- Location filtering
- Rating filtering
- Price range filtering
- Sorting options

### ✅ Booking Management
- Easy booking creation
- Status tracking
- Approval/rejection workflow
- Custom messages
- Price negotiation
- Cancellation support

### ✅ Notifications
- Real-time notifications for booking events
- Unread count tracking
- Mark as read functionality

### ✅ Dashboard Integration
- Tourist dashboard with booking list
- Provider dashboard with booking management
- Statistics display for providers
- Tab-based navigation

### ✅ Responsive Design
- Mobile-friendly layouts
- Tablet support
- Desktop optimization

---

## Next Steps

1. **Test the complete flow** with different provider types
2. **Customize the UI** to match your brand
3. **Add additional fields** if needed for your specific use case
4. **Implement payment integration** for completing bookings
5. **Add email notifications** for better user engagement
6. **Set up analytics** to track booking metrics

---

## Support & Documentation

- **API Documentation:** See `PROVIDER_BOOKING_API.md`
- **Implementation Details:** See `PROVIDER_BOOKING_IMPLEMENTATION.md`
- **Backend Code:** `/workspace/backend/src/`
- **Frontend Code:** `/workspace/frontend/src/`

---

## Troubleshooting Commands

### Check if backend is running
```bash
curl http://localhost:8085/
```

### View backend logs
```bash
cd /workspace/backend
node server.js
# Look for any error messages
```

### Test database connection
```bash
# In server.js, check the database connection message
# Should see: "MongoDB connected successfully"
```

### Clear browser cache
- Chrome/Edge: Ctrl+Shift+Delete
- Firefox: Ctrl+Shift+Delete
- Safari: Cmd+Option+E

---

## Success Criteria

Your implementation is working correctly if:

1. ✅ Tourists can browse and search providers
2. ✅ Tourists can view provider details
3. ✅ Tourists can create booking requests
4. ✅ Tourists can view their bookings in dashboard
5. ✅ Providers can see booking requests
6. ✅ Providers can approve/reject bookings
7. ✅ Status updates are reflected in real-time
8. ✅ Notifications are created for booking events
9. ✅ All role-based access controls work properly
10. ✅ UI is responsive on all devices

Congratulations! Your provider booking system is now fully functional! 🎉