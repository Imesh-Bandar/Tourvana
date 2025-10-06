# Booking System Troubleshooting Guide

## Common Issues and Solutions

### Issue 1: "Booking page not loading"

**Symptoms:**
- Frontend booking pages show loading spinner indefinitely
- Console shows 404 or network errors
- API requests fail

**Solutions:**

1. **Verify Backend is Running:**
   ```bash
   cd backend
   npm start
   ```
   Should see: "Tourvana backend server is running at http://localhost:8085"

2. **Check API URL Configuration:**
   - Frontend: `frontend/.env`
   - Should contain: `VITE_API_URL=http://localhost:8085/api/v1`

3. **Test API Connectivity:**
   ```bash
   cd backend
   node test-booking-apis.js
   ```
   All endpoints should show as "reachable" (✅)

4. **Check Database Connection:**
   - Verify MongoDB is running
   - Check `backend/.env` for correct `MONGODB_URI`

### Issue 2: "401 Unauthorized" Error

**Symptoms:**
- API returns "Unauthorized" or "No token provided"
- User can't create or view bookings

**Solutions:**

1. **Verify User is Logged In:**
   ```javascript
   // In browser console
   localStorage.getItem('token')
   ```
   Should return a token string

2. **Check Token Expiry:**
   - Tokens expire after 24 hours
   - Solution: Log out and log back in

3. **Verify API Headers:**
   ```javascript
   // In frontend code
   headers: {
     'Authorization': `Bearer ${token}`
   }
   ```

### Issue 3: "Booking not showing in list"

**Symptoms:**
- Created booking successfully but not showing in "My Bookings"
- Empty list when bookings exist

**Solutions:**

1. **Check User Role:**
   - Tourists use `/tourist` endpoints
   - Providers use `/provider` or `/guide` or `/event-manager` endpoints

2. **Verify User ID:**
   ```javascript
   // In browser console
   const user = JSON.parse(localStorage.getItem('user'))
   console.log(user.id || user._id)
   ```

3. **Check Filter Parameters:**
   ```javascript
   // Try fetching without filters
   GET /api/v1/tours/bookings/tourist
   // Instead of
   GET /api/v1/tours/bookings/tourist?status=confirmed
   ```

4. **Use Unified Booking Endpoint:**
   ```javascript
   GET /api/v1/unified-bookings/tourist/all
   ```
   This returns ALL bookings across all types

### Issue 4: "Can't accept/reject booking"

**Symptoms:**
- Provider can't change booking status
- "Not authorized" error

**Solutions:**

1. **Verify Provider Role:**
   ```javascript
   const user = JSON.parse(localStorage.getItem('user'))
   console.log(user.primary_role) // Should be tour_guide, food_provider, or event_manager
   ```

2. **Check Booking Ownership:**
   - Provider must be the one assigned to the booking
   - Check `provider_id`, `tour_guide_id`, or `event_manager_id`

3. **Verify Status Flow:**
   - Can only accept/reject bookings in 'pending' status
   - Can't reject already confirmed bookings

### Issue 5: "Database/Model Errors"

**Symptoms:**
- Server crashes with model errors
- "Model not found" errors
- Validation errors

**Solutions:**

1. **Restart Server:**
   ```bash
   cd backend
   # Kill existing process
   pkill -f "node"
   # Start again
   npm start
   ```

2. **Clear Node Modules:**
   ```bash
   cd backend
   rm -rf node_modules
   npm install
   npm start
   ```

3. **Check Model Imports:**
   All booking models should import from `backend/src/models/Booking/`:
   - ✅ `TourGuideBooking.model.js`
   - ✅ `FoodMenuBooking.model.js`
   - ✅ `FoodPackageBooking.model.js`
   - ✅ `EventTicketBooking.model.js`

## Quick Diagnostic Commands

### 1. Test All Booking Endpoints:
```bash
cd backend
node test-booking-apis.js
```

### 2. Check Server Status:
```bash
curl http://localhost:8085/
# Should return: "Welcome to the Tourvana backend API!"
```

### 3. Test Authentication:
```bash
curl -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 4. Test Tourist Bookings (with token):
```bash
curl -X GET http://localhost:8085/api/v1/unified-bookings/tourist/all \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Check Database Connection:
```bash
# In backend directory
node -e "require('./src/config/DBConnection.js').default()"
```

## API Testing with Postman/Thunder Client

### 1. Create Environment:
- Variable: `baseUrl`
- Value: `http://localhost:8085/api/v1`
- Variable: `token`
- Value: (get from login response)

### 2. Test Login:
```
POST {{baseUrl}}/auth/login
Body (JSON):
{
  "email": "tourist@example.com",
  "password": "password123"
}
```

Copy `token` from response and set it in environment.

### 3. Test Create Booking:
```
POST {{baseUrl}}/tours/bookings
Headers:
  Authorization: Bearer {{token}}
Body (JSON):
{
  "tour_guide_id": "GUIDE_ID_HERE",
  "destination": "Paris",
  "start_date": "2024-12-01",
  "end_date": "2024-12-05",
  "number_of_people": 2,
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "1234567890",
  "total_amount": 1000
}
```

### 4. Test Get Bookings:
```
GET {{baseUrl}}/unified-bookings/tourist/all
Headers:
  Authorization: Bearer {{token}}
```

## Frontend Debugging

### 1. Check API Service:
```javascript
// In browser console
import api from './services/api.js'
console.log(api.tourGuideBooking)
console.log(api.unifiedBooking)
```

### 2. Check Auth State:
```javascript
// In React component
console.log('User:', localStorage.getItem('user'))
console.log('Token:', localStorage.getItem('token'))
```

### 3. Monitor API Calls:
- Open Browser DevTools > Network tab
- Filter by "XHR" or "Fetch"
- Look for requests to booking endpoints
- Check request/response details

## Log Files

Check these locations for detailed error logs:

1. **Backend Logs:**
   - Console output (stdout)
   - Check for error stack traces

2. **Browser Console:**
   - F12 > Console
   - Look for red error messages
   - Check network tab for failed requests

3. **MongoDB Logs:**
   - Check MongoDB connection errors
   - Verify database and collection names

## Contact & Support

If issues persist after trying these solutions:

1. Check the main documentation:
   - `BOOKING_COLLECTIONS_GUIDE.md`
   - `BOOKING_API_INTEGRATION_SUMMARY.md`

2. Review the code:
   - Controllers: `backend/src/controller/booking/`
   - Models: `backend/src/models/Booking/`
   - Routes: `backend/src/routes/Booking/`

3. Test individual components:
   - Run test script: `node test-booking-apis.js`
   - Use Postman collections
   - Check server logs carefully

## Common Error Messages

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "Tourist not found" | Invalid user ID or wrong role | Verify user is logged in as tourist |
| "Tour guide not found" | Invalid tour_guide_id | Use valid ObjectId from database |
| "Booking not found" | Wrong booking ID or no access | Check booking ownership |
| "Start date must be in future" | Invalid date | Use future dates |
| "Invalid status transition" | Wrong status change | Check status flow rules |
| "Missing required fields" | Incomplete booking data | Provide all required fields |
| "Not authorized" | Wrong user role or ownership | Check user role and booking ownership |

## Prevention Tips

1. **Always validate input data** before sending to API
2. **Check user authentication** before making booking requests
3. **Handle errors gracefully** in frontend (try-catch blocks)
4. **Use TypeScript** for better type safety (optional)
5. **Test thoroughly** after any changes
6. **Monitor server logs** during development

## Health Check Endpoints

Test these to verify system health:

```bash
# Server alive
GET /

# Database connection
GET /api/v1/health (if implemented)

# Authentication working
POST /api/v1/auth/login
```

All should return successful responses before testing bookings.
