# API Integration Quick Start Guide

## 🚀 Getting Started

This guide will help you quickly test and verify the API integration between your frontend and backend.

## 📋 Prerequisites

1. **Backend Server Running**: Ensure your backend server is running on `http://localhost:8085`
2. **Database Connected**: MongoDB connection should be active
3. **Environment Variables**: All required environment variables should be set
4. **Frontend Server**: React development server should be running

## 🔧 Quick Setup

### 1. Start the Backend Server
```bash
cd backend
npm install
npm start
```

### 2. Start the Frontend Server
```bash
cd frontend
npm install
npm run dev
```

## 🧪 Testing the Integration

### Method 1: Using the Admin Test Panel (Recommended)

1. **Login as Admin**: Use an admin account to access the test panel
2. **Navigate to Admin Dashboard**: Go to `/admin/dashboard`
3. **Find API Test Panel**: Look for the "API Integration Test Panel" component
4. **Run Tests**: Click "Run Full API Test" to test all endpoints
5. **Check Results**: Review the success rates for each API category

### Method 2: Manual Testing

#### Test Authentication
1. **Register**: Create a new account at `/signup`
2. **Login**: Login with your credentials at `/signin`
3. **Profile**: Check if user data loads correctly

#### Test Booking APIs (as Tourist)
1. **Food Booking**: 
   - Go to food providers page
   - Select a food item
   - Try to create a booking
   - Check for success/error messages

2. **Hotel Booking**:
   - Browse hotels
   - Select a room
   - Create a booking
   - Verify booking appears in dashboard

3. **Event Booking**:
   - Browse events
   - Book an event
   - Check booking status

4. **Tour Booking**:
   - Find tour guides
   - Book a tour
   - Verify in bookings list

#### Test Provider APIs
1. **Login as Provider**: Use a provider account
2. **View Bookings**: Check if bookings load correctly
3. **Manage Bookings**: Try to approve/reject bookings
4. **Update Status**: Change booking statuses

## 🔍 Debugging Common Issues

### 1. Authentication Issues
- **Problem**: "Access denied" or "Invalid token"
- **Solution**: Check if token is stored in localStorage
- **Debug**: Open browser dev tools → Application → Local Storage

### 2. API Endpoint Errors
- **Problem**: 404 errors on API calls
- **Solution**: Verify backend routes are properly registered
- **Debug**: Check browser Network tab for failed requests

### 3. CORS Issues
- **Problem**: Cross-origin request blocked
- **Solution**: Ensure backend CORS is configured for frontend URL
- **Debug**: Check console for CORS error messages

### 4. Data Format Issues
- **Problem**: Booking creation fails
- **Solution**: Verify data structure matches backend models
- **Debug**: Check request payload in Network tab

## 📊 Success Indicators

### ✅ Integration is Working When:
- User can login/logout successfully
- User data persists across page refreshes
- Bookings can be created without errors
- Success/error messages appear appropriately
- Provider dashboards show correct data
- Search functionality returns results

### ❌ Integration Needs Attention When:
- Frequent 401/403 errors
- Bookings fail to create
- User data doesn't persist
- No error messages on failures
- Empty dashboards for providers
- Search returns no results

## 🛠️ Using the API Test Utilities

### In Browser Console:
```javascript
// Import the test utilities (if available globally)
import { runAPIIntegrationTest } from './src/utils/apiTest.js';

// Run comprehensive tests
runAPIIntegrationTest().then(results => {
  console.log('Test Results:', results);
});
```

### Test Specific Booking:
```javascript
import { testBookingCreation } from './src/utils/apiTest.js';

// Test food booking
testBookingCreation('food', {
  provider_id: 'your-provider-id',
  items: [{ menu_item_id: 'item-id', quantity: 1, price: 10 }],
  booking_date: '2024-12-20',
  delivery_time: '12:00',
  contact_name: 'Test User',
  contact_email: 'test@example.com',
  contact_phone: '+1234567890'
});
```

## 📝 Monitoring API Health

### Check API Status:
1. **Health Endpoint**: `GET http://localhost:8085/`
2. **Auth Test**: `GET http://localhost:8085/api/v1/auth/me` (with token)
3. **Database**: Verify MongoDB connection in backend logs

### Monitor Performance:
- Check response times in Network tab
- Monitor memory usage in backend
- Watch for error patterns in console

## 🚨 Emergency Troubleshooting

### If Nothing Works:
1. **Clear Browser Storage**: Clear localStorage and cookies
2. **Restart Servers**: Stop and restart both frontend and backend
3. **Check Environment**: Verify all environment variables
4. **Database Reset**: If needed, reset database to clean state
5. **Dependency Check**: Ensure all npm packages are installed

### Quick Fixes:
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Reset database (if needed)
# mongosh
# use your_database_name
# db.dropDatabase()
```

## 📞 Getting Help

### Check These First:
1. **Console Errors**: Browser developer console
2. **Network Tab**: Failed API requests
3. **Backend Logs**: Server console output
4. **Database Logs**: MongoDB connection status

### Common Error Messages and Solutions:

| Error | Cause | Solution |
|-------|-------|----------|
| "Access denied" | No/invalid token | Re-login or check token storage |
| "User not found" | Token expired | Clear storage and re-login |
| "Validation error" | Invalid data format | Check request payload structure |
| "Provider not found" | Invalid provider ID | Verify provider exists in database |
| "CORS error" | Cross-origin issue | Check backend CORS configuration |

## ✅ Final Checklist

Before considering integration complete:

- [ ] User authentication works
- [ ] User data persists correctly
- [ ] All booking types can be created
- [ ] Provider dashboards load data
- [ ] Search functionality works
- [ ] Error messages are user-friendly
- [ ] Success notifications appear
- [ ] No console errors during normal use
- [ ] Mobile responsiveness maintained
- [ ] Performance is acceptable

## 🎯 Success Metrics

**Target Success Rates:**
- Authentication APIs: 100%
- Booking APIs: 95%+
- Search APIs: 95%+
- Profile APIs: 100%

**Performance Targets:**
- API response time: <500ms
- Page load time: <3s
- Error rate: <1%

---

**Need Help?** Check the comprehensive `API_INTEGRATION_SUMMARY.md` for detailed technical information.

**Last Updated**: December 2024