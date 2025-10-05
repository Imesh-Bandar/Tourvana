#!/usr/bin/env node

/**
 * Test script to verify browse pages API fixes
 */

const API_BASE_URL = 'http://localhost:8085/api/v1';

// Test function to make API calls
async function testAPI(endpoint, description) {
  try {
    console.log(`\n🧪 Testing: ${description}`);
    console.log(`📡 Endpoint: ${API_BASE_URL}${endpoint}`);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    const data = await response.json();
    
    if (response.ok) {
      console.log(`✅ Success: ${data.message || 'Request successful'}`);
      if (data.data) {
        if (Array.isArray(data.data)) {
          console.log(`📊 Data: Found ${data.data.length} items`);
        } else if (data.data.hotels) {
          console.log(`📊 Data: Found ${data.data.hotels.length} hotels`);
        } else if (data.data.events) {
          console.log(`📊 Data: Found ${data.data.events.length} events`);
        } else if (data.data.packages) {
          console.log(`📊 Data: Found ${data.data.packages.length} packages`);
        } else if (data.data.food_items) {
          console.log(`📊 Data: Found ${data.data.food_items.length} food items`);
        } else {
          console.log(`📊 Data: Response structure:`, Object.keys(data.data));
        }
      }
      return true;
    } else {
      console.log(`❌ Failed: ${data.message || 'Request failed'}`);
      return false;
    }
  } catch (error) {
    console.log(`💥 Error: ${error.message}`);
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('🚀 Testing Browse Pages API Fixes');
  console.log('==================================');
  
  const tests = [
    // Public Events
    ['/public/events', 'Public Events API'],
    
    // Public Hotels
    ['/public/hotels', 'Public Hotels API'],
    
    // Public Food
    ['/public/food/packages', 'Public Food Packages API'],
    ['/public/food/menu-items', 'Public Food Menu Items API'],
    
    // Trip Packages (Public)
    ['/trip-packages', 'Public Trip Packages API'],
  ];
  
  let passed = 0;
  let total = tests.length;
  
  for (const [endpoint, description] of tests) {
    const success = await testAPI(endpoint, description);
    if (success) passed++;
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('\n📈 Test Results');
  console.log('================');
  console.log(`✅ Passed: ${passed}/${total}`);
  console.log(`❌ Failed: ${total - passed}/${total}`);
  
  if (passed === total) {
    console.log('\n🎉 All tests passed! Browse pages should work correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Check the backend server and routes.');
  }
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/`);
    if (response.ok) {
      console.log('✅ Backend server is running');
      return true;
    }
  } catch (error) {
    console.log('❌ Backend server is not running. Please start it with: cd backend && npm start');
    return false;
  }
}

// Run the tests
async function main() {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runTests();
  } else {
    console.log('\n💡 To start the backend server:');
    console.log('   cd backend && npm start');
  }
}

main().catch(console.error);