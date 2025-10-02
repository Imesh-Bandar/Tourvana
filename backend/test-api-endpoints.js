#!/usr/bin/env node

/**
 * API Endpoint Validation Script
 * Tests all major API endpoints to ensure proper integration
 * 
 * Usage: node test-api-endpoints.js
 */

import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8085/api/v1';
let authToken = '';
let testUserId = '';
let testProviderId = '';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.blue}ℹ${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.magenta}${msg}${colors.reset}\n`)
};

// Test user credentials
const testTourist = {
  name: 'Test Tourist',
  email: `test.tourist.${Date.now()}@example.com`,
  password: 'Test123!',
  role: 'tourist',
  contact_number: '+1234567890'
};

const testProvider = {
  name: 'Test Food Provider',
  email: `test.provider.${Date.now()}@example.com`,
  password: 'Test123!',
  role: 'food_provider',
  contact_number: '+1234567890',
  food_provider: {
    business_name: 'Test Restaurant',
    description: 'Test restaurant description',
    cuisine_type: ['Italian', 'Pizza'],
    license_number: 'TEST123'
  }
};

/**
 * Make API request
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` })
    }
  };

  const fetchOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, fetchOptions);
    const data = await response.json();
    
    return {
      status: response.status,
      ok: response.ok,
      data
    };
  } catch (error) {
    return {
      status: 0,
      ok: false,
      error: error.message
    };
  }
}

/**
 * Test authentication endpoints
 */
async function testAuthentication() {
  log.section('Testing Authentication Endpoints');

  // Test registration
  log.info('Testing registration...');
  const regResponse = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(testTourist)
  });

  if (regResponse.ok && regResponse.data.success) {
    log.success('Registration successful');
    authToken = regResponse.data.token;
    testUserId = regResponse.data.user._id;
  } else {
    log.error(`Registration failed: ${regResponse.data.message || 'Unknown error'}`);
    return false;
  }

  // Test login
  log.info('Testing login...');
  const loginResponse = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: testTourist.email,
      password: testTourist.password
    })
  });

  if (loginResponse.ok && loginResponse.data.success) {
    log.success('Login successful');
    authToken = loginResponse.data.token;
  } else {
    log.error(`Login failed: ${loginResponse.data.message}`);
    return false;
  }

  // Test get current user
  log.info('Testing get current user...');
  const meResponse = await apiRequest('/auth/me', { method: 'GET' });

  if (meResponse.ok && meResponse.data.success) {
    log.success('Get current user successful');
  } else {
    log.error(`Get current user failed: ${meResponse.data.message}`);
  }

  return true;
}

/**
 * Test profile endpoints
 */
async function testProfile() {
  log.section('Testing Profile Endpoints');

  // Test get profile
  log.info('Testing get profile...');
  const profileResponse = await apiRequest('/profile', { method: 'GET' });

  if (profileResponse.ok && profileResponse.data.success) {
    log.success('Get profile successful');
  } else {
    log.error(`Get profile failed: ${profileResponse.data.message}`);
  }

  // Test update profile
  log.info('Testing update profile...');
  const updateResponse = await apiRequest('/profile', {
    method: 'PUT',
    body: JSON.stringify({
      location: 'Test Location',
      contact_number: '+1234567891'
    })
  });

  if (updateResponse.ok && updateResponse.data.success) {
    log.success('Update profile successful');
  } else {
    log.warning(`Update profile failed: ${updateResponse.data.message}`);
  }
}

/**
 * Test search endpoints
 */
async function testSearch() {
  log.section('Testing Search Endpoints');

  // Test search providers
  log.info('Testing search providers...');
  const searchResponse = await apiRequest('/search/providers?type=food_provider', {
    method: 'GET'
  });

  if (searchResponse.ok) {
    log.success('Search providers successful');
  } else {
    log.error(`Search providers failed: ${searchResponse.data?.message}`);
  }

  // Test get provider details (if we have a provider)
  if (testProviderId) {
    log.info('Testing get provider details...');
    const detailsResponse = await apiRequest(`/search/providers/${testProviderId}`, {
      method: 'GET'
    });

    if (detailsResponse.ok) {
      log.success('Get provider details successful');
    } else {
      log.error(`Get provider details failed: ${detailsResponse.data?.message}`);
    }
  }
}

/**
 * Test booking endpoints
 */
async function testBookings() {
  log.section('Testing Booking Endpoints');

  // Register a provider first for testing
  log.info('Creating test provider...');
  const providerRegResponse = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(testProvider)
  });

  if (providerRegResponse.ok && providerRegResponse.data.success) {
    testProviderId = providerRegResponse.data.user._id;
    log.success('Test provider created');
  } else {
    log.warning('Could not create test provider, skipping some booking tests');
  }

  // Test get tourist bookings
  log.info('Testing get tourist bookings...');
  const touristBookingsResponse = await apiRequest('/bookings/tourist', {
    method: 'GET'
  });

  if (touristBookingsResponse.ok && touristBookingsResponse.data.success) {
    log.success('Get tourist bookings successful');
  } else {
    log.error(`Get tourist bookings failed: ${touristBookingsResponse.data?.message}`);
  }

  // Test create booking
  if (testProviderId) {
    log.info('Testing create booking...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    
    const bookingData = {
      provider_id: testProviderId,
      provider_type: 'food_provider',
      service_date: tomorrow.toISOString().split('T')[0],
      service_time: '10:00',
      duration: 2,
      group_size: 2,
      total_cost: 100,
      contact_number: '+1234567890',
      contact_email: testTourist.email,
      location: 'Test Location'
    };

    const createResponse = await apiRequest('/bookings/create', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });

    if (createResponse.ok && createResponse.data.success) {
      log.success('Create booking successful');
    } else {
      log.error(`Create booking failed: ${createResponse.data?.message}`);
    }
  }
}

/**
 * Test food booking endpoints
 */
async function testFoodBookings() {
  log.section('Testing Food Booking Endpoints');

  // Test get food bookings
  log.info('Testing get food bookings...');
  const foodBookingsResponse = await apiRequest('/food/bookings/tourist', {
    method: 'GET'
  });

  if (foodBookingsResponse.ok) {
    log.success('Get food bookings successful');
  } else {
    log.error(`Get food bookings failed: ${foodBookingsResponse.data?.message}`);
  }
}

/**
 * Test event booking endpoints
 */
async function testEventBookings() {
  log.section('Testing Event Booking Endpoints');

  // Test get event bookings
  log.info('Testing get event bookings...');
  const eventBookingsResponse = await apiRequest('/events/bookings/tourist', {
    method: 'GET'
  });

  if (eventBookingsResponse.ok) {
    log.success('Get event bookings successful');
  } else {
    log.error(`Get event bookings failed: ${eventBookingsResponse.data?.message}`);
  }
}

/**
 * Test hotel booking endpoints
 */
async function testHotelBookings() {
  log.section('Testing Hotel Booking Endpoints');

  // Test get hotel bookings
  log.info('Testing get hotel bookings...');
  const hotelBookingsResponse = await apiRequest('/hotels/bookings/tourist', {
    method: 'GET'
  });

  if (hotelBookingsResponse.ok) {
    log.success('Get hotel bookings successful');
  } else {
    log.error(`Get hotel bookings failed: ${hotelBookingsResponse.data?.message}`);
  }
}

/**
 * Test cart endpoints
 */
async function testCart() {
  log.section('Testing Cart Endpoints');

  // Test get cart
  log.info('Testing get cart...');
  const cartResponse = await apiRequest('/cart', { method: 'GET' });

  if (cartResponse.ok) {
    log.success('Get cart successful');
  } else {
    log.error(`Get cart failed: ${cartResponse.data?.message}`);
  }
}

/**
 * Main test runner
 */
async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('  API ENDPOINT INTEGRATION TEST');
  console.log('  Base URL:', API_BASE_URL);
  console.log('='.repeat(60) + '\n');

  try {
    // Check if server is running
    log.info('Checking if server is running...');
    const healthCheck = await apiRequest('/', { method: 'GET' });
    if (!healthCheck.ok && healthCheck.status === 0) {
      log.error('Server is not running. Please start the server first.');
      process.exit(1);
    }
    log.success('Server is running');

    // Run all tests
    const authSuccess = await testAuthentication();
    if (!authSuccess) {
      log.error('Authentication tests failed. Stopping tests.');
      return;
    }

    await testProfile();
    await testSearch();
    await testBookings();
    await testFoodBookings();
    await testEventBookings();
    await testHotelBookings();
    await testCart();

    log.section('Test Summary');
    log.success('All tests completed!');
    log.info(`Test User ID: ${testUserId}`);
    log.info(`Test Provider ID: ${testProviderId}`);
    log.info(`Auth Token: ${authToken.substring(0, 20)}...`);

  } catch (error) {
    log.error(`Test execution failed: ${error.message}`);
    console.error(error);
  }
}

// Run tests
runTests();
