/**
 * Test Script for All Booking APIs
 * Tests the connectivity and basic functionality of all booking endpoints
 */

import fetch from 'node-fetch';

const API_BASE_URL = process.env.API_URL || 'http://localhost:8085/api/v1';

// Test endpoints
const endpoints = {
  // Tour Guide Bookings
  tourGuideBookings: {
    tourist: `${API_BASE_URL}/tours/bookings/tourist`,
    guide: `${API_BASE_URL}/tours/bookings/guide`,
    create: `${API_BASE_URL}/tours/bookings`,
  },
  
  // Food Menu Bookings
  foodMenuBookings: {
    tourist: `${API_BASE_URL}/food-menu-bookings/tourist`,
    provider: `${API_BASE_URL}/food-menu-bookings/provider`,
    create: `${API_BASE_URL}/food-menu-bookings`,
  },
  
  // Food Package Bookings
  foodPackageBookings: {
    tourist: `${API_BASE_URL}/food-package-bookings/tourist`,
    provider: `${API_BASE_URL}/food-package-bookings/provider`,
    create: `${API_BASE_URL}/food-package-bookings`,
  },
  
  // Event Ticket Bookings
  eventTicketBookings: {
    tourist: `${API_BASE_URL}/event-ticket-bookings/tourist`,
    eventManager: `${API_BASE_URL}/event-ticket-bookings/event-manager`,
    create: `${API_BASE_URL}/event-ticket-bookings`,
  },
  
  // Unified Bookings
  unifiedBookings: {
    touristAll: `${API_BASE_URL}/unified-bookings/tourist/all`,
    touristStats: `${API_BASE_URL}/unified-bookings/tourist/statistics`,
    providerAll: `${API_BASE_URL}/unified-bookings/provider/all`,
  }
};

// Test function
async function testEndpoint(name, url, method = 'GET', body = null, token = null) {
  try {
    console.log(`\n🔍 Testing ${name}...`);
    console.log(`   URL: ${url}`);
    console.log(`   Method: ${method}`);
    
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };
    
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(url, options);
    const data = await response.json();
    
    if (response.ok) {
      console.log(`   ✅ SUCCESS (${response.status})`);
      console.log(`   Response:`, data.success ? 'Success' : 'Failed');
      return { success: true, data };
    } else {
      console.log(`   ⚠️  ENDPOINT EXISTS but returned error (${response.status})`);
      console.log(`   Message:`, data.message || 'No message');
      return { success: false, error: data.message, status: response.status };
    }
  } catch (error) {
    console.log(`   ❌ FAILED - ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Run tests
async function runTests() {
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('   BOOKING API CONNECTIVITY TEST');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`   Base URL: ${API_BASE_URL}`);
  console.log('   Note: These tests check if endpoints are reachable.');
  console.log('   Authentication errors (401/403) mean the endpoint exists.');
  console.log('═══════════════════════════════════════════════════════\n');
  
  const results = {
    total: 0,
    reachable: 0,
    unreachable: 0
  };
  
  // Test all endpoints
  for (const [category, categoryEndpoints] of Object.entries(endpoints)) {
    console.log(`\n📦 ${category.toUpperCase()}`);
    console.log('─────────────────────────────────────────────────────');
    
    for (const [name, url] of Object.entries(categoryEndpoints)) {
      results.total++;
      const result = await testEndpoint(`${category}.${name}`, url);
      
      // Endpoint is reachable if we get any response (even 401/403)
      if (result.success || (result.status && [401, 403, 400].includes(result.status))) {
        results.reachable++;
      } else {
        results.unreachable++;
      }
    }
  }
  
  // Summary
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('   SUMMARY');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`   Total Endpoints: ${results.total}`);
  console.log(`   ✅ Reachable: ${results.reachable}`);
  console.log(`   ❌ Unreachable: ${results.unreachable}`);
  console.log('═══════════════════════════════════════════════════════\n');
  
  if (results.unreachable === 0) {
    console.log('🎉 All booking endpoints are properly connected!\n');
  } else {
    console.log('⚠️  Some endpoints are not reachable. Check server logs.\n');
  }
}

// Run the tests
runTests().catch(console.error);
