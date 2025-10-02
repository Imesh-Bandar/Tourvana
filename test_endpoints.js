#!/usr/bin/env node

/**
 * Simple endpoint testing script
 * Run this to verify all booking endpoints are properly registered
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:8085/api/v1';

// Test endpoints without authentication (should return 401)
const testEndpoints = [
  '/food-bookings/tourist',
  '/event-bookings/tourist', 
  '/hotel-bookings/tourist',
  '/tours/bookings/tourist'
];

async function testEndpoint(endpoint) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`);
    const status = response.status;
    
    if (status === 401) {
      console.log(`✅ ${endpoint} - Endpoint exists (401 Unauthorized as expected)`);
      return true;
    } else if (status === 404) {
      console.log(`❌ ${endpoint} - Endpoint NOT FOUND (404)`);
      return false;
    } else {
      console.log(`⚠️  ${endpoint} - Unexpected status: ${status}`);
      return true; // Endpoint exists but different response
    }
  } catch (error) {
    console.log(`❌ ${endpoint} - Connection error: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Testing Booking Endpoints...\n');
  
  let passed = 0;
  let total = testEndpoints.length;
  
  for (const endpoint of testEndpoints) {
    const success = await testEndpoint(endpoint);
    if (success) passed++;
  }
  
  console.log(`\n📊 Results: ${passed}/${total} endpoints working`);
  
  if (passed === total) {
    console.log('🎉 All booking endpoints are properly registered!');
  } else {
    console.log('⚠️  Some endpoints need attention. Check server.js route registration.');
  }
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch(`${BASE_URL.replace('/api/v1', '')}/`);
    if (response.ok) {
      console.log('✅ Backend server is running\n');
      return true;
    }
  } catch (error) {
    console.log('❌ Backend server is not running. Please start the server first.');
    console.log('   Run: cd backend && npm start\n');
    return false;
  }
}

// Main execution
async function main() {
  console.log('🚀 Booking Endpoints Test\n');
  
  const serverRunning = await checkServer();
  if (!serverRunning) {
    process.exit(1);
  }
  
  await runTests();
}

main().catch(console.error);