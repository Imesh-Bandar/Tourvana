#!/usr/bin/env node

/**
 * Comprehensive Booking System Test Script
 * Tests all booking APIs and verifies data flow to provider dashboards
 */

import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';

const API_BASE_URL = 'http://localhost:8085/api/v1';
const FRONTEND_URL = 'http://localhost:5173';

// Test configuration
const TEST_CONFIG = {
  // Test user credentials (you'll need to create these users first)
  tourist: {
    email: 'tourist@test.com',
    password: 'password123'
  },
  foodProvider: {
    email: 'foodprovider@test.com',
    password: 'password123'
  },
  tourGuide: {
    email: 'tourguide@test.com',
    password: 'password123'
  },
  eventManager: {
    email: 'eventmanager@test.com',
    password: 'password123'
  },
  hotelManager: {
    email: 'hotelmanager@test.com',
    password: 'password123'
  }
};

// Test results storage
let testResults = [];
let authTokens = {};

// Helper function to make API calls
async function apiCall(endpoint, options = {}) {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    const data = await response.json();
    return {
      success: response.ok,
      status: response.status,
      data: data
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Login function
async function login(userType, credentials) {
  console.log(`🔐 Logging in as ${userType}...`);
  
  const response = await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });

  if (response.success && response.data.token) {
    authTokens[userType] = response.data.token;
    console.log(`✅ ${userType} login successful`);
    return true;
  } else {
    console.log(`❌ ${userType} login failed:`, response.data?.message || response.error);
    return false;
  }
}

// Test booking creation
async function testBookingCreation(bookingType, bookingData, token) {
  console.log(`📝 Testing ${bookingType} booking creation...`);

  const endpoints = {
    food: '/food-bookings',
    tour: '/tours/bookings',
    event: '/event-bookings',
    hotel: '/hotel-bookings'
  };

  const response = await apiCall(endpoints[bookingType], {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(bookingData)
  });

  const result = {
    type: `${bookingType} booking creation`,
    success: response.success,
    status: response.status,
    message: response.data?.message || response.error,
    bookingId: response.data?.data?._id || response.data?.booking?._id,
    timestamp: new Date().toISOString()
  };

  testResults.push(result);

  if (result.success) {
    console.log(`✅ ${bookingType} booking created successfully`);
    console.log(`   Booking ID: ${result.bookingId}`);
  } else {
    console.log(`❌ ${bookingType} booking creation failed:`, result.message);
  }

  return result;
}

// Test provider dashboard data retrieval
async function testProviderDashboard(providerType, token) {
  console.log(`📊 Testing ${providerType} dashboard data retrieval...`);

  const endpoints = {
    foodProvider: '/food-bookings/provider',
    tourGuide: '/tours/bookings/guide',
    eventManager: '/event-bookings/manager',
    hotelManager: '/hotel-bookings/manager'
  };

  const response = await apiCall(endpoints[providerType], {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const result = {
    type: `${providerType} dashboard data`,
    success: response.success,
    status: response.status,
    message: response.data?.message || response.error,
    bookingCount: response.data?.data?.bookings?.length || response.data?.bookings?.length || 0,
    timestamp: new Date().toISOString()
  };

  testResults.push(result);

  if (result.success) {
    console.log(`✅ ${providerType} dashboard data retrieved successfully`);
    console.log(`   Found ${result.bookingCount} bookings`);
  } else {
    console.log(`❌ ${providerType} dashboard data retrieval failed:`, result.message);
  }

  return result;
}

// Generate test booking data
function generateTestBookingData() {
  const baseDate = new Date();
  const tomorrow = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);
  const dayAfter = new Date(baseDate.getTime() + 48 * 60 * 60 * 1000);

  return {
    food: {
      provider_id: '507f1f77bcf86cd799439011', // You'll need to replace with actual provider IDs
      items: [{
        menu_item_id: '507f1f77bcf86cd799439012',
        quantity: 2,
        special_instructions: 'Test food booking'
      }],
      service_type: 'delivery',
      delivery_address: '123 Test Street, Test City',
      delivery_time: '12:00',
      contact_name: 'Test Tourist',
      contact_email: 'tourist@test.com',
      contact_phone: '1234567890',
      special_requests: 'Test special requests',
      booking_date: tomorrow.toISOString().split('T')[0]
    },
    tour: {
      tour_guide_id: '507f1f77bcf86cd799439013',
      destination: 'Test Destination Tour',
      tour_date: tomorrow.toISOString().split('T')[0],
      number_of_people: 3,
      contact_name: 'Test Tourist',
      contact_email: 'tourist@test.com',
      contact_phone: '1234567890',
      special_requests: 'Test tour requests',
      language_preference: 'English',
      booking_type: 'custom'
    },
    event: {
      event_id: '507f1f77bcf86cd799439014',
      number_of_tickets: 2,
      contact_name: 'Test Tourist',
      contact_email: 'tourist@test.com',
      contact_phone: '1234567890',
      special_requests: 'Test event requests',
      ticket_type: 'standard'
    },
    hotel: {
      hotel_manager_id: '507f1f77bcf86cd799439015',
      booking_type: 'room',
      rooms: [{
        room_id: '507f1f77bcf86cd799439016',
        quantity: 1
      }],
      check_in_date: tomorrow.toISOString().split('T')[0],
      check_out_date: dayAfter.toISOString().split('T')[0],
      number_of_guests: 2,
      number_of_adults: 2,
      number_of_children: 0,
      primary_guest: {
        name: 'Test Tourist',
        email: 'tourist@test.com',
        phone: '1234567890'
      },
      special_requests: 'Test hotel requests'
    }
  };
}

// Main test execution
async function runBookingTests() {
  console.log('🚀 Starting Booking System Tests...\n');

  // Step 1: Login all users
  console.log('=== STEP 1: USER AUTHENTICATION ===');
  const loginResults = await Promise.all([
    login('tourist', TEST_CONFIG.tourist),
    login('foodProvider', TEST_CONFIG.foodProvider),
    login('tourGuide', TEST_CONFIG.tourGuide),
    login('eventManager', TEST_CONFIG.eventManager),
    login('hotelManager', TEST_CONFIG.hotelManager)
  ]);

  if (!loginResults.every(result => result)) {
    console.log('\n❌ Some user logins failed. Please check user credentials and try again.');
    return;
  }

  console.log('\n=== STEP 2: BOOKING CREATION TESTS ===');
  
  // Step 2: Test booking creation
  const testBookingData = generateTestBookingData();
  const touristToken = authTokens.tourist;

  const bookingTests = await Promise.all([
    testBookingCreation('food', testBookingData.food, touristToken),
    testBookingCreation('tour', testBookingData.tour, touristToken),
    testBookingCreation('event', testBookingData.event, touristToken),
    testBookingCreation('hotel', testBookingData.hotel, touristToken)
  ]);

  // Wait a moment for database operations to complete
  console.log('\n⏳ Waiting for database operations to complete...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  console.log('\n=== STEP 3: PROVIDER DASHBOARD TESTS ===');
  
  // Step 3: Test provider dashboard data retrieval
  const dashboardTests = await Promise.all([
    testProviderDashboard('foodProvider', authTokens.foodProvider),
    testProviderDashboard('tourGuide', authTokens.tourGuide),
    testProviderDashboard('eventManager', authTokens.eventManager),
    testProviderDashboard('hotelManager', authTokens.hotelManager)
  ]);

  // Generate test report
  generateTestReport();
}

// Generate comprehensive test report
function generateTestReport() {
  console.log('\n=== TEST RESULTS SUMMARY ===');

  const successfulTests = testResults.filter(result => result.success);
  const failedTests = testResults.filter(result => !result.success);

  console.log(`✅ Successful Tests: ${successfulTests.length}`);
  console.log(`❌ Failed Tests: ${failedTests.length}`);
  console.log(`📊 Total Tests: ${testResults.length}`);

  if (failedTests.length > 0) {
    console.log('\n=== FAILED TESTS ===');
    failedTests.forEach(test => {
      console.log(`❌ ${test.type}: ${test.message}`);
    });
  }

  // Save detailed report to file
  const reportData = {
    summary: {
      total: testResults.length,
      successful: successfulTests.length,
      failed: failedTests.length,
      timestamp: new Date().toISOString()
    },
    results: testResults
  };

  fs.writeFileSync('booking-test-report.json', JSON.stringify(reportData, null, 2));
  console.log('\n📄 Detailed report saved to: booking-test-report.json');

  // Provide recommendations
  console.log('\n=== RECOMMENDATIONS ===');
  if (failedTests.length === 0) {
    console.log('🎉 All tests passed! Your booking system is working correctly.');
  } else {
    console.log('🔧 Some tests failed. Please check:');
    console.log('   1. Database connection and collections');
    console.log('   2. User accounts and permissions');
    console.log('   3. Provider and service IDs in test data');
    console.log('   4. Backend server is running and accessible');
    console.log('   5. Authentication tokens are valid');
  }
}

// Frontend integration test
function generateFrontendTestInstructions() {
  const instructions = `
=== FRONTEND BOOKING TEST INSTRUCTIONS ===

1. SETUP:
   - Start backend server: npm run dev (from root directory)
   - Start frontend server: cd frontend && npm run dev
   - Ensure both servers are running

2. CREATE TEST USERS:
   - Register users with the following roles:
     * Tourist: tourist@test.com / password123
     * Food Provider: foodprovider@test.com / password123
     * Tour Guide: tourguide@test.com / password123
     * Event Manager: eventmanager@test.com / password123
     * Hotel Manager: hotelmanager@test.com / password123

3. TEST BOOKING FLOW:
   a) Login as Tourist
   b) Browse to provider profile pages
   c) Submit booking for each provider type
   d) Verify success messages

4. TEST PROVIDER DASHBOARDS:
   a) Login as each provider type
   b) Navigate to dashboard
   c) Check Orders/Bookings tab
   d) Verify new bookings appear

5. VERIFICATION CHECKLIST:
   □ Food booking appears in Food Provider Dashboard
   □ Tour booking appears in Tour Guide Dashboard
   □ Event booking appears in Event Manager Dashboard
   □ Hotel booking appears in Hotel Manager Dashboard
   □ All booking details are correctly displayed
   □ Booking status can be updated by providers

6. TROUBLESHOOTING:
   - Check browser console for errors
   - Verify API endpoints in Network tab
   - Check backend logs for errors
   - Ensure database is connected and accessible
`;

  console.log(instructions);
  fs.writeFileSync('frontend-test-instructions.txt', instructions);
}

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('📋 Booking System Test Script');
  console.log('=============================\n');

  // Check if we should run API tests or just generate instructions
  const args = process.argv.slice(2);
  
  if (args.includes('--frontend-only')) {
    generateFrontendTestInstructions();
  } else if (args.includes('--help')) {
    console.log(`
Usage: node test-booking-system.js [options]

Options:
  --frontend-only    Generate frontend test instructions only
  --help            Show this help message

Default: Run full API tests (requires backend server running)

Before running API tests:
1. Start your backend server
2. Create test users with the credentials in TEST_CONFIG
3. Update provider/service IDs in generateTestBookingData()
`);
  } else {
    runBookingTests().catch(error => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
  }
}

export { runBookingTests, generateTestBookingData, testBookingCreation, testProviderDashboard };