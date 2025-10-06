/**
 * Test script for new booking APIs
 * This script tests all the new booking endpoints
 * 
 * Usage: node test-new-booking-apis.js
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:8085';
const API_BASE = `${BASE_URL}/api/v1`;

// Test tokens (replace with actual tokens from your system)
const TOURIST_TOKEN = process.env.TOURIST_TOKEN || 'your_tourist_token_here';
const FOOD_PROVIDER_TOKEN = process.env.FOOD_PROVIDER_TOKEN || 'your_food_provider_token_here';
const EVENT_MANAGER_TOKEN = process.env.EVENT_MANAGER_TOKEN || 'your_event_manager_token_here';

// Test IDs (replace with actual IDs from your database)
const TEST_DATA = {
  provider_id: process.env.TEST_PROVIDER_ID || 'provider_id_here',
  menu_item_id: process.env.TEST_MENU_ITEM_ID || 'menu_item_id_here',
  package_id: process.env.TEST_PACKAGE_ID || 'package_id_here',
  event_id: process.env.TEST_EVENT_ID || 'event_id_here'
};

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✓ ${message}`, 'green');
}

function logError(message) {
  log(`✗ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'cyan');
}

function logWarning(message) {
  log(`⚠ ${message}`, 'yellow');
}

async function makeRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    return { status: 0, error: error.message };
  }
}

// Test Food Menu Booking APIs
async function testFoodMenuBookingAPIs() {
  log('\n========================================', 'blue');
  log('Testing Food Menu Booking APIs', 'blue');
  log('========================================', 'blue');

  // Test 1: Create Food Menu Booking
  logInfo('Test 1: Creating food menu booking...');
  const createResponse = await makeRequest('/food-menu-bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOURIST_TOKEN}` },
    body: JSON.stringify({
      provider_id: TEST_DATA.provider_id,
      items: [{
        menu_item_id: TEST_DATA.menu_item_id,
        quantity: 2,
        special_instructions: 'Extra spicy'
      }],
      booking_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      delivery_time: '18:00',
      service_type: 'delivery',
      contact_name: 'Test User',
      contact_email: 'test@example.com',
      contact_phone: '+1234567890',
      delivery_address: {
        street: '123 Test St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'USA'
      }
    })
  });

  if (createResponse.status === 201) {
    logSuccess('Food menu booking created successfully');
    const bookingId = createResponse.data.data.booking._id;
    
    // Test 2: Get Tourist Bookings
    logInfo('Test 2: Getting tourist bookings...');
    const getTouristResponse = await makeRequest('/food-menu-bookings/tourist', {
      method: 'GET',
      headers: { Authorization: `Bearer ${TOURIST_TOKEN}` }
    });
    
    if (getTouristResponse.status === 200) {
      logSuccess(`Retrieved ${getTouristResponse.data.data.bookings.length} bookings`);
    } else {
      logError(`Failed to get tourist bookings: ${getTouristResponse.status}`);
    }

    // Test 3: Get Booking Details
    logInfo('Test 3: Getting booking details...');
    const getDetailsResponse = await makeRequest(`/food-menu-bookings/${bookingId}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${TOURIST_TOKEN}` }
    });
    
    if (getDetailsResponse.status === 200) {
      logSuccess('Retrieved booking details successfully');
    } else {
      logError(`Failed to get booking details: ${getDetailsResponse.status}`);
    }

    return bookingId;
  } else {
    logError(`Failed to create food menu booking: ${createResponse.status}`);
    if (createResponse.data) {
      logError(`Error: ${createResponse.data.message}`);
    }
    return null;
  }
}

// Test Food Package Booking APIs
async function testFoodPackageBookingAPIs() {
  log('\n========================================', 'blue');
  log('Testing Food Package Booking APIs', 'blue');
  log('========================================', 'blue');

  logInfo('Test 1: Creating food package booking...');
  const createResponse = await makeRequest('/food-package-bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOURIST_TOKEN}` },
    body: JSON.stringify({
      provider_id: TEST_DATA.provider_id,
      package_id: TEST_DATA.package_id,
      number_of_packages: 2,
      booking_date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0],
      delivery_time: '14:00',
      service_type: 'catering',
      event_type: 'birthday',
      guest_count: 50,
      contact_name: 'Test User',
      contact_email: 'test@example.com',
      contact_phone: '+1234567890'
    })
  });

  if (createResponse.status === 201) {
    logSuccess('Food package booking created successfully');
    return createResponse.data.data.booking._id;
  } else {
    logError(`Failed to create food package booking: ${createResponse.status}`);
    if (createResponse.data) {
      logError(`Error: ${createResponse.data.message}`);
    }
    return null;
  }
}

// Test Event Ticket Booking APIs
async function testEventTicketBookingAPIs() {
  log('\n========================================', 'blue');
  log('Testing Event Ticket Booking APIs', 'blue');
  log('========================================', 'blue');

  logInfo('Test 1: Creating event ticket booking...');
  const createResponse = await makeRequest('/event-ticket-bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOURIST_TOKEN}` },
    body: JSON.stringify({
      event_id: TEST_DATA.event_id,
      number_of_tickets: 2,
      ticket_type: 'regular',
      attendees: [
        {
          name: 'Test User 1',
          email: 'test1@example.com',
          age: 30
        },
        {
          name: 'Test User 2',
          email: 'test2@example.com',
          age: 28
        }
      ],
      contact_name: 'Test User',
      contact_email: 'test@example.com',
      contact_phone: '+1234567890'
    })
  });

  if (createResponse.status === 201) {
    logSuccess('Event ticket booking created successfully');
    logInfo(`Confirmation code: ${createResponse.data.data.booking.confirmation_code}`);
    return createResponse.data.data.booking._id;
  } else {
    logError(`Failed to create event ticket booking: ${createResponse.status}`);
    if (createResponse.data) {
      logError(`Error: ${createResponse.data.message}`);
    }
    return null;
  }
}

// Test Unified Booking APIs
async function testUnifiedBookingAPIs() {
  log('\n========================================', 'blue');
  log('Testing Unified Booking APIs', 'blue');
  log('========================================', 'blue');

  // Test 1: Get All Tourist Bookings
  logInfo('Test 1: Getting all tourist bookings...');
  const getAllResponse = await makeRequest('/unified-bookings/tourist/all', {
    method: 'GET',
    headers: { Authorization: `Bearer ${TOURIST_TOKEN}` }
  });

  if (getAllResponse.status === 200) {
    const { bookings, statistics, pagination } = getAllResponse.data.data;
    logSuccess(`Retrieved ${pagination.totalCount} total bookings`);
    logInfo(`Bookings by type: ${JSON.stringify(statistics.by_type, null, 2)}`);
    logInfo(`Bookings by status: ${JSON.stringify(statistics.by_status, null, 2)}`);
  } else {
    logError(`Failed to get all bookings: ${getAllResponse.status}`);
  }

  // Test 2: Get Booking Statistics
  logInfo('Test 2: Getting booking statistics...');
  const getStatsResponse = await makeRequest('/unified-bookings/tourist/statistics', {
    method: 'GET',
    headers: { Authorization: `Bearer ${TOURIST_TOKEN}` }
  });

  if (getStatsResponse.status === 200) {
    const { overall } = getStatsResponse.data.data;
    logSuccess(`Total bookings: ${overall.total_bookings}`);
    logSuccess(`Total spent: $${overall.total_spent.toFixed(2)}`);
  } else {
    logError(`Failed to get statistics: ${getStatsResponse.status}`);
  }

  // Test 3: Filter by booking type
  logInfo('Test 3: Filtering bookings by type...');
  const filterResponse = await makeRequest('/unified-bookings/tourist/all?booking_type=food_menu', {
    method: 'GET',
    headers: { Authorization: `Bearer ${TOURIST_TOKEN}` }
  });

  if (filterResponse.status === 200) {
    logSuccess(`Retrieved ${filterResponse.data.data.pagination.totalCount} food menu bookings`);
  } else {
    logError(`Failed to filter bookings: ${filterResponse.status}`);
  }
}

// Test Provider Actions
async function testProviderActions(bookingId, bookingType) {
  if (!bookingId) {
    logWarning('Skipping provider action tests - no booking ID available');
    return;
  }

  log('\n========================================', 'blue');
  log(`Testing Provider Actions for ${bookingType}`, 'blue');
  log('========================================', 'blue');

  const endpoint = bookingType === 'food_menu' 
    ? '/food-menu-bookings' 
    : bookingType === 'food_package'
    ? '/food-package-bookings'
    : '/event-ticket-bookings';

  const token = bookingType === 'event_ticket' ? EVENT_MANAGER_TOKEN : FOOD_PROVIDER_TOKEN;

  // Test 1: Accept Booking
  logInfo('Test 1: Accepting booking...');
  const acceptResponse = await makeRequest(`${endpoint}/${bookingId}/accept`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      provider_response: 'Booking accepted!',
      estimated_preparation_time: '30 minutes'
    })
  });

  if (acceptResponse.status === 200) {
    logSuccess('Booking accepted successfully');
  } else {
    logError(`Failed to accept booking: ${acceptResponse.status}`);
  }

  // Test 2: Confirm Booking
  logInfo('Test 2: Confirming booking...');
  const confirmResponse = await makeRequest(`${endpoint}/${bookingId}/confirm`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      provider_response: 'Booking confirmed!'
    })
  });

  if (confirmResponse.status === 200) {
    logSuccess('Booking confirmed successfully');
  } else {
    logError(`Failed to confirm booking: ${confirmResponse.status}`);
  }
}

// Main test runner
async function runTests() {
  log('\n╔════════════════════════════════════════╗', 'cyan');
  log('║   Booking System API Test Suite       ║', 'cyan');
  log('╚════════════════════════════════════════╝', 'cyan');

  logWarning('\nIMPORTANT: Please set environment variables:');
  logWarning('- TOURIST_TOKEN');
  logWarning('- FOOD_PROVIDER_TOKEN');
  logWarning('- EVENT_MANAGER_TOKEN');
  logWarning('- TEST_PROVIDER_ID');
  logWarning('- TEST_MENU_ITEM_ID');
  logWarning('- TEST_PACKAGE_ID');
  logWarning('- TEST_EVENT_ID\n');

  try {
    // Test Food Menu Bookings
    const foodMenuBookingId = await testFoodMenuBookingAPIs();
    
    // Test Food Package Bookings
    const foodPackageBookingId = await testFoodPackageBookingAPIs();
    
    // Test Event Ticket Bookings
    const eventTicketBookingId = await testEventTicketBookingAPIs();
    
    // Test Unified Bookings
    await testUnifiedBookingAPIs();
    
    // Test Provider Actions (if tokens are available)
    if (FOOD_PROVIDER_TOKEN !== 'your_food_provider_token_here') {
      await testProviderActions(foodMenuBookingId, 'food_menu');
    } else {
      logWarning('\nSkipping provider action tests - no provider token available');
    }

    log('\n╔════════════════════════════════════════╗', 'green');
    log('║   Test Suite Completed                 ║', 'green');
    log('╚════════════════════════════════════════╝', 'green');
    
  } catch (error) {
    logError(`\nTest suite failed: ${error.message}`);
    console.error(error);
  }
}

// Check if running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export { runTests };
