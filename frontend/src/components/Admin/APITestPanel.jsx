import React, { useState } from 'react';
import { runAPIIntegrationTest, testBookingCreation } from '../../utils/apiTest';
import { getCurrentUserRole, getCurrentUserId } from '../../utils/authUtils';
import { showSuccess, showError, showInfo } from '../../utils/notifications';

const APITestPanel = () => {
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const userRole = getCurrentUserRole();
  const userId = getCurrentUserId();

  const runTests = async () => {
    setTesting(true);
    showInfo('Starting API integration tests...');
    
    try {
      const results = await runAPIIntegrationTest();
      setTestResults(results);
      
      if (results.successRates.overall >= 80) {
        showSuccess(`API Integration Test Complete! Overall Success: ${results.successRates.overall}%`);
      } else {
        showError(`API Integration Test Complete with issues. Overall Success: ${results.successRates.overall}%`);
      }
    } catch (error) {
      showError('Failed to run API tests: ' + error.message);
    } finally {
      setTesting(false);
    }
  };

  const testSpecificBooking = async (bookingType) => {
    const testData = getTestBookingData(bookingType);
    if (!testData) {
      showError(`No test data available for ${bookingType} booking`);
      return;
    }

    setTesting(true);
    try {
      const success = await testBookingCreation(bookingType, testData);
      if (success) {
        showSuccess(`${bookingType} booking test passed!`);
      } else {
        showError(`${bookingType} booking test failed!`);
      }
    } catch (error) {
      showError(`${bookingType} booking test error: ` + error.message);
    } finally {
      setTesting(false);
    }
  };

  const getTestBookingData = (bookingType) => {
    const baseData = {
      contact_name: 'Test User',
      contact_email: 'test@example.com',
      contact_phone: '+1234567890'
    };

    switch (bookingType) {
      case 'food':
        return {
          provider_id: '507f1f77bcf86cd799439011', // Test provider ID
          items: [{
            menu_item_id: '507f1f77bcf86cd799439012',
            quantity: 2,
            price: 15.99,
            special_instructions: 'Test order'
          }],
          booking_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          delivery_time: '12:00',
          service_type: 'delivery',
          delivery_address: {
            street: '123 Test St',
            city: 'Test City',
            state: 'Test State',
            zipCode: '12345',
            country: 'Test Country'
          },
          ...baseData
        };
      
      case 'hotel':
        return {
          room_id: '507f1f77bcf86cd799439013',
          check_in_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          check_out_date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0],
          number_of_guests: 2,
          special_requests: 'Test booking',
          ...baseData
        };
      
      case 'event':
        return {
          event_id: '507f1f77bcf86cd799439014',
          number_of_tickets: 2,
          special_requests: 'Test event booking',
          ...baseData
        };
      
      case 'tour':
        return {
          tour_guide_id: '507f1f77bcf86cd799439015',
          start_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          end_date: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().split('T')[0],
          group_size: 4,
          location: 'Test Location',
          special_requests: 'Test tour booking',
          ...baseData
        };
      
      default:
        return null;
    }
  };

  const getStatusColor = (rate) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusIcon = (rate) => {
    if (rate >= 80) return '✅';
    if (rate >= 60) return '⚠️';
    return '❌';
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">API Integration Test Panel</h3>
        <div className="text-sm text-gray-500">
          User: {userRole} ({userId})
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={runTests}
            disabled={testing}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {testing ? 'Running Tests...' : 'Run Full API Test'}
          </button>
          
          <div className="text-sm text-gray-600">
            Tests all API endpoints based on your user role
          </div>
        </div>

        {userRole === 'tourist' && (
          <div className="border-t pt-4">
            <h4 className="text-md font-medium text-gray-900 mb-3">Test Booking Creation</h4>
            <div className="flex flex-wrap gap-2">
              {['food', 'hotel', 'event', 'tour'].map(type => (
                <button
                  key={type}
                  onClick={() => testSpecificBooking(type)}
                  disabled={testing}
                  className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  Test {type} booking
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Note: These tests use dummy data and may fail if test providers don't exist
            </p>
          </div>
        )}

        {testResults && (
          <div className="border-t pt-4">
            <h4 className="text-md font-medium text-gray-900 mb-3">Test Results</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Auth APIs</span>
                  <span className={`text-sm font-bold ${getStatusColor(testResults.successRates.auth)}`}>
                    {getStatusIcon(testResults.successRates.auth)} {testResults.successRates.auth}%
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Booking APIs</span>
                  <span className={`text-sm font-bold ${getStatusColor(testResults.successRates.booking)}`}>
                    {getStatusIcon(testResults.successRates.booking)} {testResults.successRates.booking}%
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Search APIs</span>
                  <span className={`text-sm font-bold ${getStatusColor(testResults.successRates.search)}`}>
                    {getStatusIcon(testResults.successRates.search)} {testResults.successRates.search}%
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Profile APIs</span>
                  <span className={`text-sm font-bold ${getStatusColor(testResults.successRates.profile)}`}>
                    {getStatusIcon(testResults.successRates.profile)} {testResults.successRates.profile}%
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-blue-900">Overall Success Rate</span>
                <span className={`text-xl font-bold ${getStatusColor(testResults.successRates.overall)}`}>
                  {getStatusIcon(testResults.successRates.overall)} {testResults.successRates.overall}%
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="border-t pt-4">
          <h4 className="text-md font-medium text-gray-900 mb-2">API Status Information</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>• Authentication: Token-based auth with localStorage</p>
            <p>• User ID: Retrieved from localStorage and auth context</p>
            <p>• Error Handling: Centralized notification system</p>
            <p>• Booking APIs: Integrated for all service types</p>
            <p>• Models: Validated and synchronized between frontend/backend</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APITestPanel;