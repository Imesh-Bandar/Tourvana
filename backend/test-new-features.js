/**
 * Test script for new features
 * Run with: node test-new-features.js
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:8085/api/v1';
const TEST_USER_TOKEN = 'your_test_jwt_token_here'; // Replace with actual token
const TEST_PROVIDER_TOKEN = 'your_test_provider_token_here'; // Replace with actual token

// Test data
const testLocation = {
  latitude: 40.7128,
  longitude: -74.0060
};

const testAddress = {
  street: "123 Main St",
  city: "New York",
  state: "NY",
  country: "USA",
  postal_code: "10001",
  coordinates: testLocation
};

const testFoodItems = [
  {
    item_id: "64f1a2b3c4d5e6f7g8h9i0j3",
    quantity: 2
  }
];

// Helper function to make API calls
async function apiCall(endpoint, method = 'GET', body = null, token = TEST_USER_TOKEN) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    console.error(`Error calling ${endpoint}:`, error.message);
    return { status: 500, data: { error: error.message } };
  }
}

// Test functions
async function testLocationSearch() {
  console.log('\n🔍 Testing Location Search...');
  
  // Test food providers search
  const providersResult = await apiCall(
    `/search/food-providers/location?latitude=${testLocation.latitude}&longitude=${testLocation.longitude}&radius=10`
  );
  console.log('Food Providers Search:', providersResult.status === 200 ? '✅' : '❌', providersResult.data);
  
  // Test food items search
  const itemsResult = await apiCall(
    `/search/food-items/location?latitude=${testLocation.latitude}&longitude=${testLocation.longitude}&radius=10&category=pizza`
  );
  console.log('Food Items Search:', itemsResult.status === 200 ? '✅' : '❌', itemsResult.data);
  
  // Test nearby providers
  const nearbyResult = await apiCall(
    `/search/nearby-providers?latitude=${testLocation.latitude}&longitude=${testLocation.longitude}&radius=5`
  );
  console.log('Nearby Providers:', nearbyResult.status === 200 ? '✅' : '❌', nearbyResult.data);
}

async function testUniversalSearch() {
  console.log('\n🌐 Testing Universal Search...');
  
  const result = await apiCall(
    `/search/universal?query=pizza&latitude=${testLocation.latitude}&longitude=${testLocation.longitude}&radius=50`
  );
  console.log('Universal Search:', result.status === 200 ? '✅' : '❌', result.data);
  
  // Test search suggestions
  const suggestionsResult = await apiCall('/search/suggestions?query=piz&limit=5');
  console.log('Search Suggestions:', suggestionsResult.status === 200 ? '✅' : '❌', suggestionsResult.data);
}

async function testLocationManagement() {
  console.log('\n📍 Testing Location Management...');
  
  // Test location update
  const updateResult = await apiCall(
    '/provider/location',
    'PUT',
    {
      address: testAddress.street,
      city: testAddress.city,
      state: testAddress.state,
      country: testAddress.country,
      postal_code: testAddress.postal_code,
      latitude: testLocation.latitude,
      longitude: testLocation.longitude
    },
    TEST_PROVIDER_TOKEN
  );
  console.log('Location Update:', updateResult.status === 200 ? '✅' : '❌', updateResult.data);
  
  // Test get location
  const getLocationResult = await apiCall('/provider/location', 'GET', null, TEST_PROVIDER_TOKEN);
  console.log('Get Location:', getLocationResult.status === 200 ? '✅' : '❌', getLocationResult.data);
  
  // Test service radius update
  const radiusResult = await apiCall(
    '/provider/service-radius',
    'PUT',
    { service_radius: 15 },
    TEST_PROVIDER_TOKEN
  );
  console.log('Service Radius Update:', radiusResult.status === 200 ? '✅' : '❌', radiusResult.data);
}

async function testFoodBooking() {
  console.log('\n🍕 Testing Food Booking...');
  
  // Test create booking
  const createBookingResult = await apiCall(
    '/food-bookings/create',
    'POST',
    {
      provider_id: "64f1a2b3c4d5e6f7g8h9i0j1", // Replace with actual provider ID
      food_items: testFoodItems,
      delivery_address: testAddress,
      delivery_instructions: "Leave at front door",
      preferred_delivery_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
      special_requests: "Extra spicy"
    }
  );
  console.log('Create Booking:', createBookingResult.status === 201 ? '✅' : '❌', createBookingResult.data);
  
  if (createBookingResult.data.data && createBookingResult.data.data._id) {
    const bookingId = createBookingResult.data.data._id;
    
    // Test get user bookings
    const userBookingsResult = await apiCall('/food-bookings/user?page=1&limit=10');
    console.log('Get User Bookings:', userBookingsResult.status === 200 ? '✅' : '❌', userBookingsResult.data);
    
    // Test get booking details
    const bookingDetailsResult = await apiCall(`/food-bookings/${bookingId}`);
    console.log('Get Booking Details:', bookingDetailsResult.status === 200 ? '✅' : '❌', bookingDetailsResult.data);
  }
}

async function testPaymentFlow() {
  console.log('\n💳 Testing Payment Flow...');
  
  // Note: This would require actual Stripe integration and test data
  console.log('⚠️  Payment testing requires Stripe test keys and actual booking IDs');
  console.log('   Please configure STRIPE_SECRET_KEY in your .env file');
  console.log('   and use actual booking IDs from the booking system');
}

async function runAllTests() {
  console.log('🚀 Starting New Features Test Suite...');
  console.log('=====================================');
  
  await testLocationSearch();
  await testUniversalSearch();
  await testLocationManagement();
  await testFoodBooking();
  await testPaymentFlow();
  
  console.log('\n=====================================');
  console.log('✅ Test suite completed!');
  console.log('\nNote: Some tests may fail if:');
  console.log('- JWT tokens are not valid');
  console.log('- Database is not populated with test data');
  console.log('- Stripe keys are not configured');
  console.log('- Server is not running on localhost:8085');
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch(console.error);
}

export { runAllTests, testLocationSearch, testUniversalSearch, testLocationManagement, testFoodBooking, testPaymentFlow };