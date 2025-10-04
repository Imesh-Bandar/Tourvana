# Quick Booking System Test Guide

## 🚀 Quick Start

### Option 1: Automated Test Script (Recommended)
```bash
# Make script executable and run
chmod +x run-booking-tests.sh
./run-booking-tests.sh
```

### Option 2: Manual Testing

#### Step 1: Start Servers
```bash
# Terminal 1: Start Backend
npm run dev

# Terminal 2: Start Frontend  
cd frontend && npm run dev
```

#### Step 2: Run API Tests
```bash
# Install node-fetch if needed
npm install node-fetch

# Run booking API tests
npm run test:bookings

# Or get frontend instructions only
npm run test:bookings:frontend
```

#### Step 3: Frontend Testing
1. Open http://localhost:5173
2. Add the BookingSystemTest component to any page
3. Login as different user types and test

## 📋 Test Checklist

### Backend API Tests
- [ ] Food booking creation
- [ ] Tour guide booking creation  
- [ ] Event booking creation
- [ ] Hotel booking creation
- [ ] Provider dashboard data retrieval

### Frontend Integration Tests
- [ ] Booking form submission works
- [ ] Success messages appear
- [ ] Bookings appear in provider dashboards
- [ ] Error handling works correctly

## 🔧 Test Commands

```bash
# Run all booking tests
npm run test:bookings

# Get frontend test instructions
npm run test:bookings:frontend

# Get help
npm run test:bookings:help

# Use the interactive script
./run-booking-tests.sh
```

## 📊 Expected Results

### Successful Test Output:
```
✅ Tourist login successful
✅ Food Provider login successful  
✅ Tour Guide login successful
✅ Event Manager login successful
✅ Hotel Manager login successful

✅ food booking created successfully
✅ tour booking created successfully
✅ event booking created successfully  
✅ hotel booking created successfully

✅ Food Provider dashboard data retrieved successfully
✅ Tour Guide dashboard data retrieved successfully
✅ Event Manager dashboard data retrieved successfully
✅ Hotel Manager dashboard data retrieved successfully

🎉 All tests passed! Your booking system is working correctly.
```

## 🛠️ Troubleshooting

### Common Issues:

1. **"Cannot find module 'node-fetch'"**
   ```bash
   npm install node-fetch
   ```

2. **"Connection refused"**
   - Ensure backend server is running on port 8085
   - Check if MongoDB is connected

3. **"User not found" errors**
   - Create test users first using the script
   - Or register manually through the frontend

4. **"Provider not found" errors**
   - Update provider IDs in test data
   - Or use real provider search in frontend test

### Test User Credentials:
```
Tourist: tourist@test.com / password123
Food Provider: foodprovider@test.com / password123  
Tour Guide: tourguide@test.com / password123
Event Manager: eventmanager@test.com / password123
Hotel Manager: hotelmanager@test.com / password123
```

## 📁 Generated Files

After running tests, you'll get:
- `booking-test-report.json` - Detailed API test results
- `frontend-test-instructions.txt` - Manual frontend test steps
- `backend.log` - Backend server logs (if auto-started)
- `frontend.log` - Frontend server logs (if auto-started)

## 🎯 Success Criteria

✅ **API Level**: All booking APIs return success responses
✅ **Database Level**: Booking records are created in MongoDB
✅ **Frontend Level**: Booking forms submit without errors
✅ **Dashboard Level**: Bookings appear in provider dashboards
✅ **Integration Level**: End-to-end flow works seamlessly

## 📞 Need Help?

If tests fail:
1. Check server logs for errors
2. Verify database connection
3. Ensure all dependencies are installed
4. Check user permissions and authentication
5. Verify API endpoints are correctly configured

The booking system should work end-to-end after passing all tests!