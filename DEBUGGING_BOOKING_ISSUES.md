# Debugging Booking Issues - Quick Fix Guide

## Issues Fixed

### 1. ✅ "Failed to load provider details" Error

**Root Cause**: Backend was returning mock services with fake IDs that couldn't be used for real bookings.

**Fix Applied**:
- Updated `backend/src/controller/search/servicesController.js` to fetch real data from database
- Now fetches actual Events, Rooms, and Tour Packages instead of mock data
- Added error handling to return empty array if no services found

**Files Modified**:
- `backend/src/controller/search/servicesController.js`
- `frontend/src/pages/Providers/ProviderProfilePage.jsx`

### 2. ✅ "Please fix the errors in the form" Error

**Root Cause**: 
- User role check was using `user.role` instead of `user.primary_role`
- Missing validation for user and provider data before booking

**Fix Applied**:
- Added proper role checking that handles both `role` and `primary_role`
- Added validation checks before submitting booking
- Added better error messages with detailed logging

## How to Test

### Prerequisites

1. **Start Backend**:
```bash
cd backend
npm install
npm start
# Backend should run on http://localhost:8085
```

2. **Start Frontend**:
```bash
cd frontend
npm install
npm run dev
# Frontend should run on http://localhost:5173
```

### Test Steps

#### Test 1: Provider Profile Page
1. **Create Test Provider** (if not already exists):
   - Sign up as a Food Provider, Tour Guide, Event Manager, or Hotel Manager
   - Complete your profile with all required information

2. **Add Services/Items**:
   - **Food Provider**: Add menu items via dashboard
   - **Tour Guide**: Create tour packages
   - **Event Manager**: Create events
   - **Hotel Manager**: Add rooms

3. **View Provider Profile**:
   - Navigate to: `/provider/{providerId}`
   - Check console for logs: "Fetching provider profile for ID: ..."
   - Should see provider details and services

#### Test 2: Booking Flow
1. **Sign in as Tourist**
2. **Navigate to Provider Profile**: `/provider/{providerId}`
3. **Click "Book Now"** on a service
4. **Check Console Logs**:
   ```
   User role: tourist
   Opening booking modal for service: {...}
   ```
5. **In Modal**: Review details and click "Submit Request"
6. **Check Console Logs**:
   ```
   Provider role: food_provider
   Provider: {...}
   Selected service: {...}
   User: {...}
   ```
7. **Verify Booking Created**:
   - Should see success message
   - Navigate to `/tourist/dashboard` to see booking

## Common Issues & Solutions

### Issue 1: "Provider not found"
**Symptoms**: Page shows "Provider not found" message

**Solutions**:
1. Check if provider ID in URL is valid MongoDB ObjectId
2. Verify provider exists in database:
   ```bash
   # In MongoDB shell
   db.users.findOne({ _id: ObjectId("YOUR_PROVIDER_ID") })
   ```
3. Check if user has primary_role set correctly

**Quick Fix**:
```javascript
// In MongoDB compass or shell
db.users.updateOne(
  { _id: ObjectId("YOUR_USER_ID") },
  { $set: { primary_role: "food_provider" } }
)
```

### Issue 2: "No services available"
**Symptoms**: Provider profile loads but shows "No services available"

**Solutions**:
1. **For Food Providers**: Add menu items
   ```bash
   # Check if menu items exist
   db.fooditems.find({ provider_id: ObjectId("YOUR_PROVIDER_ID") })
   ```

2. **For Hotel Managers**: Add rooms
   ```bash
   # Check if rooms exist
   db.hotel_rooms.find({ manager_id: ObjectId("YOUR_PROVIDER_ID") })
   ```

3. **For Event Managers**: Create events
   ```bash
   # Check if events exist
   db.events.find({ manager_id: ObjectId("YOUR_PROVIDER_ID") })
   ```

4. **For Tour Guides**: Create tour packages
   ```bash
   # Check if packages exist
   db.trippackages.find({ guide_id: ObjectId("YOUR_PROVIDER_ID") })
   ```

### Issue 3: Booking fails with validation error
**Symptoms**: Booking submission fails with backend error

**Check**:
1. **User Info**: Make sure user has required fields
   ```javascript
   console.log(user); // Check: name, email, contact_number
   ```

2. **Service ID**: Verify it's a valid MongoDB ObjectId
   ```javascript
   console.log(selectedService.id); // Should be like: "507f1f77bcf86cd799439011"
   ```

3. **Backend Logs**: Check backend console for detailed error
   ```bash
   # Backend should show validation errors
   ```

### Issue 4: "Only tourists can book services"
**Symptoms**: Non-tourist users can't book

**This is intentional!** Only users with role 'tourist' can book services.

**Solution**: Sign in with a tourist account or change user role:
```javascript
// In MongoDB
db.users.updateOne(
  { _id: ObjectId("YOUR_USER_ID") },
  { $set: { primary_role: "tourist" } }
)
```

## Testing Checklist

- [ ] Backend is running on port 8085
- [ ] Frontend is running on port 5173
- [ ] User is signed in as tourist
- [ ] Provider has at least one service/item added
- [ ] Provider profile page loads successfully
- [ ] Services are displayed on provider profile
- [ ] Booking modal opens when clicking "Book Now"
- [ ] Booking submits successfully
- [ ] Booking appears in tourist dashboard

## API Endpoints Verification

Test these endpoints directly to verify backend is working:

### 1. Get Provider Profile
```bash
curl http://localhost:8085/api/v1/search/profile/{PROVIDER_ID}
```
**Expected Response**:
```json
{
  "success": true,
  "message": "Provider profile fetched successfully",
  "data": {
    "provider": {...},
    "services": [...]
  }
}
```

### 2. Create Booking (requires auth token)
```bash
curl -X POST http://localhost:8085/api/v1/food-bookings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "food_provider_id": "PROVIDER_ID",
    "items": [{"menu_item_id": "ITEM_ID", "quantity": 1}],
    "delivery_address": "Test Address",
    "delivery_date": "2025-10-10",
    "delivery_time": "12:00",
    "contact_name": "Test User",
    "contact_email": "test@test.com",
    "contact_phone": "1234567890"
  }'
```

## Environment Variables

Make sure these are set correctly:

**Backend `.env`**:
```env
PORT=8085
MONGODB_URI=mongodb://localhost:27017/tourvana
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

**Frontend `.env`**:
```env
VITE_API_URL=http://localhost:8085/api/v1
```

## Quick Debug Commands

### Check User Role
```javascript
// In browser console on any page
console.log('User:', JSON.parse(localStorage.getItem('user')));
```

### Check Auth Token
```javascript
// In browser console
console.log('Token:', localStorage.getItem('token'));
```

### Clear localStorage and Re-login
```javascript
// In browser console
localStorage.clear();
// Then sign in again
```

## Still Having Issues?

1. **Check Browser Console** (F12) for error messages
2. **Check Backend Console** for API errors
3. **Check Network Tab** (F12 → Network) to see actual API responses
4. **Enable Verbose Logging**:
   - Already added console.log statements in the code
   - Look for logs starting with "Provider role:", "User:", etc.

## Success Indicators

When everything is working, you should see:

1. ✅ Provider profile loads with services
2. ✅ Console shows: "Fetching provider profile for ID: ..."
3. ✅ Console shows: "Provider profile response: {success: true, ...}"
4. ✅ Services displayed with "Book Now" buttons
5. ✅ Clicking "Book Now" opens modal
6. ✅ Clicking "Submit Request" creates booking
7. ✅ Success message appears
8. ✅ Redirected to tourist dashboard
9. ✅ Booking visible in dashboard

---

**Last Updated**: 2025-10-04  
**Version**: 2.0  
**Status**: Issues Fixed ✅
