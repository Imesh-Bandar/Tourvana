/**
 * Simple test script to verify backend functionality
 * Run with: node test-backend.js
 * 
 * Note: Make sure to install node-fetch first:
 * npm install node-fetch
 */

// For Node.js environments that don't have fetch built-in
async function fetchPolyfill(url, options) {
  try {
    const response = await fetch(url, options);
    return response;
  } catch (error) {
    // If fetch is not available, provide a helpful message
    console.log('❌ fetch is not available. Please install node-fetch or use a newer Node.js version (18+)');
    throw error;
  }
}

const BASE_URL = 'http://localhost:8085/api/v1';

// Test functions
async function testAPI(endpoint, description) {
  try {
    console.log(`\n🧪 Testing: ${description}`);
    console.log(`📡 GET ${BASE_URL}${endpoint}`);
    
    const response = await fetchPolyfill(`${BASE_URL}${endpoint}`);
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Success:', data.success ? 'API working' : 'API returned false success');
      if (data.data) {
        if (Array.isArray(data.data)) {
          console.log(`📊 Results: ${data.data.length} items`);
        } else if (data.data.providers) {
          console.log(`📊 Results: ${data.data.providers.length} providers`);
        } else if (data.data.totalUsers !== undefined) {
          console.log(`📊 Stats: ${data.data.totalUsers} total users`);
        }
      }
    } else {
      console.log('❌ Error:', data.message || 'Unknown error');
    }
  } catch (error) {
    console.log('🚨 Network Error:', error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting Backend API Tests\n');
  console.log('=' .repeat(50));
  
  // Test search endpoints
  await testAPI('/search/providers', 'Search all providers');
  await testAPI('/search/providers?provider_type=food_provider', 'Search food providers');
  await testAPI('/search/providers?provider_type=tour_guide', 'Search tour guides');
  await testAPI('/search/providers?search_query=food', 'Search with query');
  await testAPI('/search/category/food_provider', 'Get food providers by category');
  await testAPI('/search/suggestions?query=test', 'Get search suggestions');
  
  // Test admin endpoints (these will fail without auth, but we can see if routes exist)
  await testAPI('/admin/dashboard/stats', 'Admin dashboard stats (expect auth error)');
  
  // Test auth endpoints
  await testAPI('/auth/me', 'Get current user (expect auth error)');
  
  console.log('\n' + '=' .repeat(50));
  console.log('🏁 Tests completed!');
  console.log('\nNote: Auth-protected endpoints will show auth errors - this is expected.');
  console.log('To fully test, you need to:');
  console.log('1. Start the backend server: npm run dev');
  console.log('2. Create some test users with different roles');
  console.log('3. Test the frontend search functionality');
}

// Run the tests
runTests().catch(console.error);