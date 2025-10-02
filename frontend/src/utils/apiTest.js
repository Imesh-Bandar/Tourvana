/**
 * API Integration Test Utilities
 * Functions to test API endpoints and ensure proper integration
 */

import api from '../services/api';
import { getCurrentUserId, getCurrentUserRole } from './authUtils';

/**
 * Test authentication endpoints
 */
export const testAuthAPIs = async () => {
  console.log('🧪 Testing Authentication APIs...');
  
  try {
    // Test getting current user
    const userResponse = await api.auth.getCurrentUser();
    console.log('✅ Get current user:', userResponse.success ? 'SUCCESS' : 'FAILED');
    
    return {
      getCurrentUser: userResponse.success
    };
  } catch (error) {
    console.error('❌ Auth API test failed:', error);
    return {
      getCurrentUser: false
    };
  }
};

/**
 * Test booking APIs based on user role
 */
export const testBookingAPIs = async () => {
  console.log('🧪 Testing Booking APIs...');
  
  const userRole = getCurrentUserRole();
  const userId = getCurrentUserId();
  
  if (!userRole || !userId) {
    console.log('❌ User not authenticated');
    return {};
  }
  
  const results = {};
  
  try {
    if (userRole === 'tourist') {
      // Test tourist booking APIs
      console.log('Testing tourist booking APIs...');
      
      // Test general bookings
      try {
        const generalBookings = await api.booking.getTouristBookings();
        results.generalBookings = generalBookings.success;
        console.log('✅ General bookings:', generalBookings.success ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        results.generalBookings = false;
        console.log('❌ General bookings: FAILED');
      }
      
      // Test food bookings
      try {
        const foodBookings = await api.foodBooking.getTouristBookings();
        results.foodBookings = foodBookings.success;
        console.log('✅ Food bookings:', foodBookings.success ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        results.foodBookings = false;
        console.log('❌ Food bookings: FAILED');
      }
      
      // Test hotel bookings
      try {
        const hotelBookings = await api.hotelBooking.getTouristBookings();
        results.hotelBookings = hotelBookings.success;
        console.log('✅ Hotel bookings:', hotelBookings.success ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        results.hotelBookings = false;
        console.log('❌ Hotel bookings: FAILED');
      }
      
      // Test event bookings
      try {
        const eventBookings = await api.eventBooking.getTouristBookings();
        results.eventBookings = eventBookings.success;
        console.log('✅ Event bookings:', eventBookings.success ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        results.eventBookings = false;
        console.log('❌ Event bookings: FAILED');
      }
      
      // Test tour bookings
      try {
        const tourBookings = await api.tourGuideBooking.getTouristBookings();
        results.tourBookings = tourBookings.success;
        console.log('✅ Tour bookings:', tourBookings.success ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        results.tourBookings = false;
        console.log('❌ Tour bookings: FAILED');
      }
      
    } else {
      // Test provider booking APIs
      console.log(`Testing ${userRole} booking APIs...`);
      
      if (userRole === 'food_provider') {
        try {
          const providerBookings = await api.foodBooking.getProviderBookings();
          results.providerBookings = providerBookings.success;
          console.log('✅ Provider food bookings:', providerBookings.success ? 'SUCCESS' : 'FAILED');
        } catch (error) {
          results.providerBookings = false;
          console.log('❌ Provider food bookings: FAILED');
        }
      } else if (userRole === 'hotel_manager') {
        try {
          const providerBookings = await api.hotelBooking.getManagerBookings();
          results.providerBookings = providerBookings.success;
          console.log('✅ Provider hotel bookings:', providerBookings.success ? 'SUCCESS' : 'FAILED');
        } catch (error) {
          results.providerBookings = false;
          console.log('❌ Provider hotel bookings: FAILED');
        }
      } else if (userRole === 'event_manager') {
        try {
          const providerBookings = await api.eventBooking.getManagerBookings();
          results.providerBookings = providerBookings.success;
          console.log('✅ Provider event bookings:', providerBookings.success ? 'SUCCESS' : 'FAILED');
        } catch (error) {
          results.providerBookings = false;
          console.log('❌ Provider event bookings: FAILED');
        }
      } else if (userRole === 'tour_guide') {
        try {
          const providerBookings = await api.tourGuideBooking.getGuideBookings();
          results.providerBookings = providerBookings.success;
          console.log('✅ Provider tour bookings:', providerBookings.success ? 'SUCCESS' : 'FAILED');
        } catch (error) {
          results.providerBookings = false;
          console.log('❌ Provider tour bookings: FAILED');
        }
      }
    }
    
    return results;
  } catch (error) {
    console.error('❌ Booking API test failed:', error);
    return results;
  }
};

/**
 * Test search APIs
 */
export const testSearchAPIs = async () => {
  console.log('🧪 Testing Search APIs...');
  
  const results = {};
  
  try {
    // Test provider search
    const searchResults = await api.search.searchProviders({ limit: 5 });
    results.searchProviders = searchResults.success;
    console.log('✅ Search providers:', searchResults.success ? 'SUCCESS' : 'FAILED');
    
    // Test search suggestions
    const suggestions = await api.search.getSearchSuggestions('food');
    results.searchSuggestions = suggestions.success;
    console.log('✅ Search suggestions:', suggestions.success ? 'SUCCESS' : 'FAILED');
    
    return results;
  } catch (error) {
    console.error('❌ Search API test failed:', error);
    return results;
  }
};

/**
 * Test profile APIs
 */
export const testProfileAPIs = async () => {
  console.log('🧪 Testing Profile APIs...');
  
  const results = {};
  
  try {
    // Test get profile
    const profile = await api.profile.getProfile();
    results.getProfile = profile.success;
    console.log('✅ Get profile:', profile.success ? 'SUCCESS' : 'FAILED');
    
    return results;
  } catch (error) {
    console.error('❌ Profile API test failed:', error);
    return results;
  }
};

/**
 * Run comprehensive API integration test
 */
export const runAPIIntegrationTest = async () => {
  console.log('🚀 Starting API Integration Test...');
  console.log('=====================================');
  
  const results = {
    auth: await testAuthAPIs(),
    booking: await testBookingAPIs(),
    search: await testSearchAPIs(),
    profile: await testProfileAPIs()
  };
  
  console.log('=====================================');
  console.log('📊 Test Results Summary:');
  
  // Calculate success rates
  const calculateSuccessRate = (testResults) => {
    const tests = Object.values(testResults);
    const passed = tests.filter(result => result === true).length;
    return tests.length > 0 ? Math.round((passed / tests.length) * 100) : 0;
  };
  
  const authSuccess = calculateSuccessRate(results.auth);
  const bookingSuccess = calculateSuccessRate(results.booking);
  const searchSuccess = calculateSuccessRate(results.search);
  const profileSuccess = calculateSuccessRate(results.profile);
  
  console.log(`🔐 Auth APIs: ${authSuccess}% success`);
  console.log(`📅 Booking APIs: ${bookingSuccess}% success`);
  console.log(`🔍 Search APIs: ${searchSuccess}% success`);
  console.log(`👤 Profile APIs: ${profileSuccess}% success`);
  
  const overallSuccess = Math.round(
    (authSuccess + bookingSuccess + searchSuccess + profileSuccess) / 4
  );
  
  console.log(`🎯 Overall Success Rate: ${overallSuccess}%`);
  
  if (overallSuccess >= 80) {
    console.log('✅ API Integration: EXCELLENT');
  } else if (overallSuccess >= 60) {
    console.log('⚠️ API Integration: GOOD (some issues)');
  } else {
    console.log('❌ API Integration: NEEDS ATTENTION');
  }
  
  return {
    results,
    successRates: {
      auth: authSuccess,
      booking: bookingSuccess,
      search: searchSuccess,
      profile: profileSuccess,
      overall: overallSuccess
    }
  };
};

/**
 * Test specific booking creation (for debugging)
 */
export const testBookingCreation = async (bookingType, testData) => {
  console.log(`🧪 Testing ${bookingType} booking creation...`);
  
  try {
    let response;
    
    switch (bookingType) {
      case 'food':
        response = await api.foodBooking.createFoodBooking(testData);
        break;
      case 'hotel':
        response = await api.hotelBooking.createBooking(testData);
        break;
      case 'event':
        response = await api.eventBooking.createBooking(testData);
        break;
      case 'tour':
        response = await api.tourGuideBooking.createBooking(testData);
        break;
      default:
        throw new Error(`Unknown booking type: ${bookingType}`);
    }
    
    console.log(`✅ ${bookingType} booking creation:`, response.success ? 'SUCCESS' : 'FAILED');
    if (!response.success) {
      console.log('Error details:', response.message || response.error);
    }
    
    return response.success;
  } catch (error) {
    console.error(`❌ ${bookingType} booking creation failed:`, error);
    return false;
  }
};

export default {
  testAuthAPIs,
  testBookingAPIs,
  testSearchAPIs,
  testProfileAPIs,
  runAPIIntegrationTest,
  testBookingCreation
};