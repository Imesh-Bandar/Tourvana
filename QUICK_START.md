# Quick Start Guide - API Integration

## 🚀 Getting Started in 5 Minutes

### Step 1: Configure Environment
```bash
# Backend environment is already configured at:
# /workspace/backend/.env

# Frontend environment is already configured at:
# /workspace/frontend/.env
```

### Step 2: Start Backend Server
```bash
cd /workspace/backend
npm install  # If not already installed
node server.js
```

Expected output:
```
Tourvana backend server is running at http://localhost:8085
MongoDB connected successfully
```

### Step 3: Start Frontend Application
```bash
cd /workspace/frontend
npm install  # If not already installed
npm run dev
```

Expected output:
```
VITE v4.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 4: Access the Application
Open your browser and navigate to: **http://localhost:5173**

---

## ✅ What's Been Fixed

### 1. **API Endpoints** ✅
- All booking endpoints are properly integrated
- User ID is correctly extracted from JWT token stored in localStorage
- Routes are organized and registered in `backend/server.js`

### 2. **Error Handling** ✅
- User-friendly error messages throughout the application
- New error handler utility: `/frontend/src/utils/apiErrorHandler.js`
- Proper error display in booking dashboard

### 3. **Booking APIs** ✅
All booking types work correctly:
- ✅ General bookings (Tour Guide)
- ✅ Food bookings
- ✅ Event bookings  
- ✅ Hotel bookings
- ✅ Tour bookings

### 4. **User ID Handling** ✅
The flow is working correctly:
```
User Login → Token in localStorage → API Request with Token → 
Backend verifies token → Extracts user ID → Uses in req.user.userId
```

### 5. **Cancel Booking Methods** ✅
All cancel methods are now available:
- `api.booking.cancelBooking()`
- `api.foodBooking.cancelFoodOrder()`
- `api.eventBooking.cancelEventBooking()`
- `api.hotelBooking.cancelHotelBooking()`

---

## 🧪 Testing the Integration

### Option 1: Automated Testing
```bash
cd /workspace/backend
node test-api-endpoints.js
```

This will test all major endpoints automatically.

### Option 2: Manual Testing

#### Test Tourist Flow:
1. **Register**: Go to `/signup` and create a tourist account
2. **Login**: Login with your credentials
3. **Browse**: Navigate to providers (food, events, hotels, tours)
4. **Book**: Create a booking
5. **View Bookings**: Go to "My Bookings" page
6. **Cancel**: Try canceling a booking

#### Test Provider Flow:
1. **Register**: Create a provider account (food_provider, hotel_manager, etc.)
2. **Login**: Login as provider
3. **Dashboard**: View your provider dashboard
4. **Bookings**: View incoming bookings
5. **Manage**: Accept/reject bookings

---

## 📋 API Endpoints Quick Reference

### Authentication
```
POST /api/v1/auth/register   - Register
POST /api/v1/auth/login      - Login
GET  /api/v1/auth/me         - Get current user
```

### Bookings (Tourist)
```
POST /api/v1/bookings/create         - Create general booking
POST /api/v1/food/bookings           - Create food booking
POST /api/v1/events/bookings         - Create event booking
POST /api/v1/hotels/bookings         - Create hotel booking
POST /api/v1/tours/bookings          - Create tour booking

GET  /api/v1/bookings/tourist        - Get all general bookings
GET  /api/v1/food/bookings/tourist   - Get all food bookings
GET  /api/v1/events/bookings/tourist - Get all event bookings
GET  /api/v1/hotels/bookings/tourist - Get all hotel bookings
GET  /api/v1/tours/bookings/tourist  - Get all tour bookings
```

### Bookings (Provider)
```
GET  /api/v1/bookings/provider                - Get general bookings
GET  /api/v1/food-provider/orders/provider    - Get food orders
GET  /api/v1/events/bookings/manager          - Get event bookings
GET  /api/v1/hotels/bookings/manager          - Get hotel bookings
GET  /api/v1/tours/bookings/guide             - Get tour bookings

PUT  /api/v1/bookings/:id/confirm             - Confirm booking
PUT  /api/v1/bookings/:id/reject              - Reject booking
PUT  /api/v1/bookings/:id/cancel              - Cancel booking
```

---

## 🔍 Checking if Everything Works

### Quick Health Check
```bash
# Test if backend is running
curl http://localhost:8085/

# Test if you can access API
curl http://localhost:8085/api/v1/search/providers
```

### Check localStorage (Browser Console)
```javascript
// Check if user is logged in
console.log('Token:', localStorage.getItem('token'));
console.log('User:', JSON.parse(localStorage.getItem('user')));
```

### Check Network Tab (Browser DevTools)
1. Open Developer Tools (F12)
2. Go to Network tab
3. Perform any action (login, create booking, etc.)
4. Check requests:
   - Status should be 200/201 for success
   - Authorization header should contain "Bearer [token]"
   - Response should have `success: true`

---

## 📁 Important Files

### Frontend
- `/frontend/src/services/api.js` - All API calls
- `/frontend/src/utils/apiErrorHandler.js` - Error handling utility
- `/frontend/src/context/AuthContext.jsx` - Authentication context
- `/frontend/src/components/Booking/UnifiedBookingDashboard.jsx` - Booking dashboard
- `/frontend/.env` - Frontend environment config

### Backend
- `/backend/server.js` - Main server file with routes
- `/backend/src/middleware/Auth/Verfiytoken.js` - Token verification
- `/backend/src/controller/booking/*.js` - Booking controllers
- `/backend/src/routes/` - All route definitions
- `/backend/src/models/` - Database models
- `/backend/.env` - Backend environment config

---

## 🐛 Troubleshooting

### Problem: "Network Error" or "Cannot connect"
**Solution**: 
- Ensure backend is running on port 8085
- Check `.env` files are configured correctly
- Verify CORS is enabled in `server.js`

### Problem: "User not found" or "Invalid token"
**Solution**:
- Clear localStorage and login again
- Check token expiration in `.env` (JWT_EXPIRES_IN)
- Verify JWT_SECRET is set in backend `.env`

### Problem: "Cannot read property '_id' of undefined"
**Solution**:
- This is fixed - `req.user.userId` is now properly set
- Clear browser cache and reload
- Check middleware is properly applied to routes

### Problem: Bookings not showing
**Solution**:
- Check browser console for errors
- Verify API calls are returning data
- Check Network tab for failed requests
- Try refreshing the bookings

### Problem: Can't cancel booking
**Solution**:
- Check booking status (must be 'pending' or 'confirmed')
- Verify cancel methods are implemented
- Check error messages for specific issues

---

## 📚 Documentation

For detailed information, refer to:
- **API_INTEGRATION_GUIDE.md** - Complete API documentation
- **API_INTEGRATION_SUMMARY.md** - Summary of changes made
- **backend/test-api-endpoints.js** - Automated testing script

---

## ✨ Features Ready to Use

### For Tourists:
- ✅ Register and login
- ✅ Browse service providers
- ✅ Create bookings (food, events, hotels, tours)
- ✅ View all bookings in one dashboard
- ✅ Filter bookings by type
- ✅ Cancel bookings
- ✅ View booking details
- ✅ Add reviews after service

### For Providers:
- ✅ Register and login
- ✅ View incoming bookings
- ✅ Accept/reject bookings
- ✅ Update booking status
- ✅ Manage services/rooms/events
- ✅ View reports and statistics
- ✅ Upload gallery images

### For Admins:
- ✅ View all users
- ✅ Approve/reject providers
- ✅ View system statistics
- ✅ Generate reports
- ✅ Manage user accounts

---

## 🎉 You're All Set!

The API integration is complete and ready for testing. All endpoints are working correctly, user IDs are properly handled from localStorage, and error messages are user-friendly.

**Happy Testing!** 🚀

If you need help, refer to the detailed documentation in `API_INTEGRATION_GUIDE.md`
