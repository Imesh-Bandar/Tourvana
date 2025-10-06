import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = 'http://localhost:8085/api/v1';
let authToken = '';
let userId = '';

// Test data
const touristCredentials = {
  email: 'tourist@test.com',
  password: 'Tourist@123'
};

const tourGuideCredentials = {
  email: 'tourguide@test.com',
  password: 'TourGuide@123'
};

const foodProviderCredentials = {
  email: 'foodprovider@test.com',
  password: 'FoodProvider@123'
};

const eventManagerCredentials = {
  email: 'eventmanager@test.com',
  password: 'EventManager@123'
};

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`Error in ${endpoint}:`, data);
      return { success: false, error: data };
    }

    return { success: true, data };
  } catch (error) {
    console.error(`Network error in ${endpoint}:`, error.message);
    return { success: false, error: error.message };
  }
}

// Test functions
async function testLogin(credentials, role) {
  console.log(`\n📝 Testing ${role} login...`);
  const result = await apiCall('/auth/login', {
    method: 'POST',
    body: credentials
  });

  if (result.success) {
    authToken = result.data.token;
    userId = result.data.user?.id || result.data.user?._id;
    console.log(`✅ ${role} login successful`);
    console.log(`   User ID: ${userId}`);
    return true;
  } else {
    console.log(`❌ ${role} login failed:`, result.error);
    return false;
  }
}

async function testTourGuideBooking() {
  console.log('\n📝 Testing Tour Guide Booking APIs...');

  // Login as tourist
  await testLogin(touristCredentials, 'Tourist');

  // Create a tour guide booking
  console.log('  Creating tour guide booking...');
  const bookingData = {
    tour_guide_id: '6736a982e2e93f0797cfcc31', // Replace with actual tour guide ID
    booking_type: 'custom',
    destination: 'Paris, France',
    tour_type: 'cultural',
    start_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    end_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    number_of_people: 2,
    contact_name: 'Test Tourist',
    contact_email: 'tourist@test.com',
    contact_phone: '+1234567890',
    special_requests: 'Need English speaking guide',
    base_price: 500
  };

  const createResult = await apiCall('/tour-guide-bookings', {
    method: 'POST',
    body: bookingData
  });

  if (createResult.success) {
    console.log('  ✅ Tour guide booking created successfully');
    const bookingId = createResult.data.booking._id;
    console.log(`     Booking ID: ${bookingId}`);

    // Get tourist bookings
    console.log('  Fetching tourist bookings...');
    const touristBookingsResult = await apiCall('/tour-guide-bookings/tourist', {
      method: 'GET'
    });

    if (touristBookingsResult.success) {
      console.log(`  ✅ Retrieved ${touristBookingsResult.data.bookings.length} tourist bookings`);
    } else {
      console.log('  ❌ Failed to fetch tourist bookings');
    }

    // Login as tour guide and accept booking
    await testLogin(tourGuideCredentials, 'Tour Guide');

    console.log('  Accepting booking as tour guide...');
    const acceptResult = await apiCall(`/tour-guide-bookings/${bookingId}/accept`, {
      method: 'PUT',
      body: {
        guide_response: 'I would be happy to guide you in Paris!',
        custom_quote: 600
      }
    });

    if (acceptResult.success) {
      console.log('  ✅ Booking accepted by tour guide');
    } else {
      console.log('  ❌ Failed to accept booking');
    }

    // Get provider bookings
    console.log('  Fetching provider bookings...');
    const providerBookingsResult = await apiCall('/tour-guide-bookings/provider', {
      method: 'GET'
    });

    if (providerBookingsResult.success) {
      console.log(`  ✅ Retrieved ${providerBookingsResult.data.bookings.length} provider bookings`);
    } else {
      console.log('  ❌ Failed to fetch provider bookings');
    }

  } else {
    console.log('  ❌ Failed to create tour guide booking');
  }
}

async function testFoodMenuBooking() {
  console.log('\n📝 Testing Food Menu Booking APIs...');

  // Login as tourist
  await testLogin(touristCredentials, 'Tourist');

  // Create a food menu booking
  console.log('  Creating food menu booking...');
  const bookingData = {
    provider_id: '6736a982e2e93f0797cfcc32', // Replace with actual food provider ID
    items: [
      {
        menu_item_id: '6736c982e2e93f0797cfcc41', // Replace with actual menu item ID
        quantity: 2,
        special_instructions: 'Extra spicy please'
      }
    ],
    booking_date: new Date(),
    delivery_time: '12:30 PM',
    service_type: 'delivery',
    delivery_address: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    },
    contact_name: 'Test Tourist',
    contact_email: 'tourist@test.com',
    contact_phone: '+1234567890',
    dietary_restrictions: ['vegetarian'],
    special_requests: 'Please deliver to the front desk'
  };

  const createResult = await apiCall('/food-menu-bookings', {
    method: 'POST',
    body: bookingData
  });

  if (createResult.success) {
    console.log('  ✅ Food menu booking created successfully');
    const bookingId = createResult.data.booking._id;
    console.log(`     Booking ID: ${bookingId}`);

    // Get tourist bookings
    console.log('  Fetching tourist food menu bookings...');
    const touristBookingsResult = await apiCall('/food-menu-bookings/tourist', {
      method: 'GET'
    });

    if (touristBookingsResult.success) {
      console.log(`  ✅ Retrieved ${touristBookingsResult.data.bookings.length} tourist bookings`);
    } else {
      console.log('  ❌ Failed to fetch tourist bookings');
    }

    // Login as food provider and accept booking
    await testLogin(foodProviderCredentials, 'Food Provider');

    console.log('  Accepting booking as food provider...');
    const acceptResult = await apiCall(`/food-menu-bookings/${bookingId}/accept`, {
      method: 'PUT',
      body: {
        provider_response: 'Order confirmed! Will be ready in 30 minutes.',
        estimated_preparation_time: '30 minutes'
      }
    });

    if (acceptResult.success) {
      console.log('  ✅ Booking accepted by food provider');
    } else {
      console.log('  ❌ Failed to accept booking');
    }

  } else {
    console.log('  ❌ Failed to create food menu booking');
  }
}

async function testEventTicketBooking() {
  console.log('\n📝 Testing Event Ticket Booking APIs...');

  // Login as tourist
  await testLogin(touristCredentials, 'Tourist');

  // Create an event ticket booking
  console.log('  Creating event ticket booking...');
  const bookingData = {
    event_id: '6736a982e2e93f0797cfcc51', // Replace with actual event ID
    event_manager_id: '6736a982e2e93f0797cfcc33', // Replace with actual event manager ID
    number_of_tickets: 2,
    ticket_type: 'regular',
    attendees: [
      {
        name: 'John Doe',
        email: 'john@test.com',
        phone: '+1234567890',
        age: 30
      },
      {
        name: 'Jane Doe',
        email: 'jane@test.com',
        phone: '+1234567891',
        age: 28
      }
    ],
    contact_name: 'Test Tourist',
    contact_email: 'tourist@test.com',
    contact_phone: '+1234567890',
    special_requests: 'Need wheelchair accessible seating',
    ticket_price: 50
  };

  const createResult = await apiCall('/event-ticket-bookings', {
    method: 'POST',
    body: bookingData
  });

  if (createResult.success) {
    console.log('  ✅ Event ticket booking created successfully');
    const bookingId = createResult.data.booking._id;
    console.log(`     Booking ID: ${bookingId}`);

    // Get tourist bookings
    console.log('  Fetching tourist event ticket bookings...');
    const touristBookingsResult = await apiCall('/event-ticket-bookings/tourist', {
      method: 'GET'
    });

    if (touristBookingsResult.success) {
      console.log(`  ✅ Retrieved ${touristBookingsResult.data.bookings.length} tourist bookings`);
    } else {
      console.log('  ❌ Failed to fetch tourist bookings');
    }

    // Login as event manager and confirm booking
    await testLogin(eventManagerCredentials, 'Event Manager');

    console.log('  Confirming booking as event manager...');
    const confirmResult = await apiCall(`/event-ticket-bookings/${bookingId}/confirm`, {
      method: 'PUT',
      body: {
        manager_response: 'Your tickets are confirmed. We have reserved wheelchair accessible seating for you.'
      }
    });

    if (confirmResult.success) {
      console.log('  ✅ Booking confirmed by event manager');
    } else {
      console.log('  ❌ Failed to confirm booking');
    }

  } else {
    console.log('  ❌ Failed to create event ticket booking');
  }
}

async function testUnifiedBookingAPI() {
  console.log('\n📝 Testing Unified Booking API...');

  // Login as tourist
  await testLogin(touristCredentials, 'Tourist');

  // Get all bookings for tourist
  console.log('  Fetching all bookings for tourist...');
  const allBookingsResult = await apiCall('/unified-bookings/tourist/all', {
    method: 'GET'
  });

  if (allBookingsResult.success) {
    console.log(`  ✅ Retrieved ${allBookingsResult.data.bookings.length} total bookings`);
    
    const stats = allBookingsResult.data.statistics;
    console.log('     Bookings by type:');
    Object.entries(stats.by_type).forEach(([type, count]) => {
      console.log(`       - ${type}: ${count}`);
    });
    
    console.log('     Bookings by status:');
    Object.entries(stats.by_status).forEach(([status, count]) => {
      if (count > 0) {
        console.log(`       - ${status}: ${count}`);
      }
    });
  } else {
    console.log('  ❌ Failed to fetch all bookings');
  }

  // Get booking statistics
  console.log('  Fetching booking statistics...');
  const statsResult = await apiCall('/unified-bookings/tourist/statistics', {
    method: 'GET'
  });

  if (statsResult.success) {
    console.log('  ✅ Retrieved booking statistics');
    const overall = statsResult.data.overall;
    console.log(`     Total bookings: ${overall.total_bookings}`);
    console.log(`     Total spent: $${overall.total_spent}`);
  } else {
    console.log('  ❌ Failed to fetch statistics');
  }
}

// Run all tests
async function runTests() {
  console.log('🚀 Starting Booking System API Tests');
  console.log('=====================================\n');

  // Test Tour Guide Booking
  await testTourGuideBooking();

  // Test Food Menu Booking
  await testFoodMenuBooking();

  // Test Event Ticket Booking
  await testEventTicketBooking();

  // Test Unified Booking API
  await testUnifiedBookingAPI();

  console.log('\n=====================================');
  console.log('✅ All API tests completed');
}

// Run tests
runTests().catch(console.error);