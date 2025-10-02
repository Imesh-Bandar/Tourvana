# API Integration Guide

## Overview
This document provides a comprehensive guide for the frontend-backend API integration in the Tourvana tourism platform.

## Authentication & User ID Management

### Token Storage
- **Token Location**: `localStorage.getItem('token')`
- **User Data Location**: `localStorage.getItem('user')`
- **User ID Access**: The user ID is automatically extracted from the JWT token on the backend via `req.user.userId`

### Backend Authentication Flow
```javascript
// middleware/Auth/Verfiytoken.js
export const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  
  req.user = user;
  req.user.userId = user._id.toString(); // User ID available here
  req.user.id = user._id.toString();
  req.user.role = user.primary_role;
  next();
}
```

### Frontend API Calls
All authenticated API calls automatically include the token:

```javascript
// services/api.js
const getAuthToken = () => localStorage.getItem('token');

const buildHeaders = (includeAuth = false) => {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};
```

## API Endpoints

### Base URL
- **Development**: `http://localhost:8085/api/v1`
- **Environment Variable**: `VITE_API_URL` (frontend) / `PORT` (backend)

### Authentication Endpoints

#### Register
```
POST /api/v1/auth/register
Body: { name, email, password, role, contact_number, [role-specific-data] }
Response: { success, token, user }
```

#### Login
```
POST /api/v1/auth/login
Body: { email, password }
Response: { success, token, user }
```

#### Get Current User
```
GET /api/v1/auth/me
Headers: { Authorization: Bearer <token> }
Response: { success, user }
```

### Booking Endpoints

#### General Bookings (Tour Guide)
```
POST /api/v1/bookings/create
GET /api/v1/bookings/tourist (Tourist bookings)
GET /api/v1/bookings/provider (Provider bookings)
GET /api/v1/bookings/:bookingId
PUT /api/v1/bookings/:bookingId/confirm
PUT /api/v1/bookings/:bookingId/reject
PUT /api/v1/bookings/:bookingId/cancel
```

#### Food Bookings
```
POST /api/v1/food/bookings
GET /api/v1/food/bookings/tourist
GET /api/v1/food-provider/orders/provider
GET /api/v1/food/bookings/:bookingId
PUT /api/v1/food/bookings/:bookingId/status
PUT /api/v1/food/bookings/:bookingId/cancel
POST /api/v1/food/bookings/:bookingId/review
```

#### Event Bookings
```
POST /api/v1/events/bookings
GET /api/v1/events/bookings/tourist
GET /api/v1/events/bookings/manager
GET /api/v1/events/bookings/:bookingId
PUT /api/v1/events/bookings/:bookingId/status
PUT /api/v1/events/bookings/:bookingId/cancel
POST /api/v1/events/bookings/:bookingId/checkin
POST /api/v1/events/bookings/:bookingId/review
```

#### Hotel Bookings
```
POST /api/v1/hotels/bookings
GET /api/v1/hotels/bookings/tourist
GET /api/v1/hotels/bookings/manager
GET /api/v1/hotels/bookings/:bookingId
PUT /api/v1/hotels/bookings/:bookingId/status
POST /api/v1/hotels/bookings/:bookingId/checkin
POST /api/v1/hotels/bookings/:bookingId/checkout
PUT /api/v1/hotels/bookings/:bookingId/cancel
POST /api/v1/hotels/bookings/:bookingId/review
```

#### Tour Guide Bookings
```
POST /api/v1/tours/bookings
GET /api/v1/tours/bookings/tourist
GET /api/v1/tours/bookings/guide
GET /api/v1/tours/bookings/:bookingId
PUT /api/v1/tours/bookings/:bookingId/status
PUT /api/v1/tours/bookings/:bookingId/start
PUT /api/v1/tours/bookings/:bookingId/complete
PUT /api/v1/tours/bookings/:bookingId/cancel
POST /api/v1/tours/bookings/:bookingId/review
```

### Profile Endpoints
```
GET /api/v1/profile
PUT /api/v1/profile
POST /api/v1/profile/upload-picture
```

### Search Endpoints
```
GET /api/v1/search/providers?type=<provider_type>&location=<location>
GET /api/v1/search/providers/:providerId
GET /api/v1/search/category/:category
GET /api/v1/search/services
GET /api/v1/search/profile/:providerId
GET /api/v1/search/providers/:providerId/items
```

### Food Provider Endpoints
```
GET /api/v1/food-provider/menu/my-items
POST /api/v1/food-provider/menu/create
PUT /api/v1/food-provider/menu/update/:itemId
DELETE /api/v1/food-provider/menu/delete/:itemId
GET /api/v1/food-provider/packages
POST /api/v1/food-provider/packages/create
PUT /api/v1/food-provider/packages/:packageId
DELETE /api/v1/food-provider/packages/:packageId
```

### Event Manager Endpoints
```
GET /api/v1/Event-Manager/my/events
POST /api/v1/Event-Manager/
PUT /api/v1/Event-Manager/:eventId
DELETE /api/v1/Event-Manager/:eventId
GET /api/v1/Event-Manager/:eventId/statistics
```

### Hotel Manager Endpoints
```
GET /api/v1/hotel-manager/rooms/my
POST /api/v1/hotel-manager/rooms
PUT /api/v1/hotel-manager/rooms/:roomId
DELETE /api/v1/hotel-manager/rooms/:roomId
GET /api/v1/hotel-manager/rooms/:roomId/availability
```

### Cart Endpoints
```
GET /api/v1/cart
POST /api/v1/cart/add
PUT /api/v1/cart/update
DELETE /api/v1/cart/remove/:itemType/:itemId
DELETE /api/v1/cart/clear
GET /api/v1/cart/count
```

### Report Endpoints
```
GET /api/v1/tour-guide/reports/bookings
GET /api/v1/event-manager/reports/bookings
GET /api/v1/food-provider/reports/income
GET /api/v1/hotel-manager/reports/income
GET /api/v1/provider/reports/bookings
GET /api/v1/provider/reports/income
```

## Error Handling

### Backend Error Format
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (only in development)"
}
```

### Frontend Error Handling
Use the error handler utility:

```javascript
import { handleApiError } from '../utils/apiErrorHandler';

try {
  const response = await api.booking.createBooking(data);
} catch (error) {
  const errorMessage = handleApiError(error, 'booking');
  alert(errorMessage);
}
```

## User Role Types
- `tourist` - Regular users who book services
- `tour_guide` - Tour guide service providers
- `food_provider` - Restaurant/food service providers
- `event_manager` - Event organizers
- `hotel_manager` - Hotel/accommodation managers
- `admin` - System administrators

## Common Request/Response Examples

### Creating a Booking (General)
```javascript
// Frontend
const bookingData = {
  provider_id: "provider_user_id",
  provider_type: "tour_guide",
  service_date: "2024-10-15",
  service_time: "10:00",
  duration: 4,
  group_size: 2,
  total_cost: 200,
  contact_number: "+1234567890",
  contact_email: "tourist@example.com",
  location: "Meeting Point Location",
  special_requests: "Optional special requests"
};

const response = await api.booking.createBooking(bookingData);
// Response: { success: true, data: { booking_id, booking } }
```

### Getting User Bookings
```javascript
// Frontend (Tourist)
const bookings = await api.booking.getTouristBookings({ status: 'pending', page: 1, limit: 10 });
// Response: { success: true, data: { bookings: [...], pagination: {...} } }

// Frontend (Provider)
const bookings = await api.booking.getProviderBookings({ status: 'pending' });
// Response: { success: true, data: { bookings: [...], pagination: {...} } }
```

### Cancelling a Booking
```javascript
// Frontend
const response = await api.booking.cancelBooking(bookingId, {
  cancellation_reason: "Change of plans"
});
// Response: { success: true, message: "Booking cancelled successfully", data: { booking } }
```

## Testing Checklist

### Authentication
- [ ] User can register with all role types
- [ ] User can login and receive token
- [ ] Token is stored in localStorage
- [ ] User data is stored in localStorage
- [ ] Token is sent with authenticated requests
- [ ] Invalid token returns 401 error
- [ ] Expired token redirects to login

### Bookings (Tourist)
- [ ] Tourist can create general bookings
- [ ] Tourist can create food bookings
- [ ] Tourist can create event bookings
- [ ] Tourist can create hotel bookings
- [ ] Tourist can create tour guide bookings
- [ ] Tourist can view all their bookings
- [ ] Tourist can filter bookings by status
- [ ] Tourist can cancel pending bookings
- [ ] Tourist can cancel confirmed bookings (with time limit)
- [ ] Tourist cannot cancel past bookings

### Bookings (Provider)
- [ ] Provider can view all their bookings
- [ ] Provider can confirm pending bookings
- [ ] Provider can reject pending bookings
- [ ] Provider can cancel bookings
- [ ] Provider receives email notifications
- [ ] Provider can update booking status

### Profile Management
- [ ] User can view their profile
- [ ] User can update profile information
- [ ] User can upload profile picture
- [ ] Role-specific fields are editable

### Error Handling
- [ ] 401 errors show "session expired" message
- [ ] 403 errors show "no permission" message
- [ ] 404 errors show "not found" message
- [ ] Network errors show "connection error" message
- [ ] Validation errors show field-specific messages

## Environment Setup

### Backend (.env)
```env
PORT=8085
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/tourvana
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8085/api/v1
```

## Common Issues & Solutions

### Issue: "User not found" when creating booking
**Solution**: Ensure the token is valid and `req.user.userId` is available in the backend controller.

### Issue: "Cannot read property '_id' of undefined"
**Solution**: Check that the user is properly populated from the token in the verifyToken middleware.

### Issue: CORS errors
**Solution**: Ensure backend CORS configuration allows the frontend origin:
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
```

### Issue: Token not being sent
**Solution**: Check that the API service includes the token in headers:
```javascript
headers['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
```

## Next Steps
1. Test all booking endpoints with Postman or the frontend
2. Verify error messages are user-friendly
3. Test role-based access control
4. Verify email notifications are sent
5. Test file upload functionality
6. Implement proper loading states in frontend
7. Add optimistic UI updates for better UX
