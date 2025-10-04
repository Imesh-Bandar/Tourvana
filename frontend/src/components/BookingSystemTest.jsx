import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { 
  foodBookingAPI, 
  eventBookingAPI, 
  hotelBookingAPI, 
  tourGuideBookingAPI,
  searchAPI 
} from '../services/api';

const BookingSystemTest = () => {
  const { user } = useContext(AuthContext);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [testStep, setTestStep] = useState('');
  const [providers, setProviders] = useState([]);

  // Test configuration with real provider search
  const [testConfig, setTestConfig] = useState({
    useRealProviders: false,
    testQuantity: 1,
    testGuestCount: 2
  });

  const addResult = (type, success, message, details = null) => {
    const result = {
      id: Date.now(),
      type,
      success,
      message,
      details,
      timestamp: new Date().toLocaleTimeString()
    };
    setTestResults(prev => [...prev, result]);
  };

  // Search for real providers to use in tests
  const searchForProviders = async () => {
    try {
      setTestStep('Searching for providers...');
      const response = await searchAPI.searchProviders({ limit: 10 });
      
      if (response.success && response.data.providers) {
        const providersByType = {
          food_provider: response.data.providers.filter(p => p.primary_role === 'food_provider')[0],
          tour_guide: response.data.providers.filter(p => p.primary_role === 'tour_guide')[0],
          event_manager: response.data.providers.filter(p => p.primary_role === 'event_manager')[0],
          hotel_manager: response.data.providers.filter(p => p.primary_role === 'hotel_manager')[0]
        };
        
        setProviders(providersByType);
        addResult('Provider Search', true, `Found providers: ${Object.keys(providersByType).filter(k => providersByType[k]).length}/4 types`);
        return providersByType;
      } else {
        addResult('Provider Search', false, 'No providers found');
        return null;
      }
    } catch (error) {
      addResult('Provider Search', false, `Error: ${error.message}`);
      return null;
    }
  };

  // Generate test booking data
  const generateTestData = (providerData) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);

    return {
      food: providerData.food_provider ? {
        provider_id: providerData.food_provider._id,
        items: [{
          menu_item_id: '507f1f77bcf86cd799439012', // Mock menu item ID
          quantity: testConfig.testQuantity,
          special_instructions: 'Test booking from frontend'
        }],
        service_type: 'delivery',
        delivery_address: '123 Test Street, Test City, TC 12345',
        delivery_time: '12:00',
        contact_name: user?.name || 'Test User',
        contact_email: user?.email || 'test@example.com',
        contact_phone: '1234567890',
        special_requests: 'This is a test booking',
        booking_date: tomorrow.toISOString().split('T')[0]
      } : null,

      tour: providerData.tour_guide ? {
        tour_guide_id: providerData.tour_guide._id,
        destination: 'Test City Tour',
        tour_date: tomorrow.toISOString().split('T')[0],
        number_of_people: testConfig.testGuestCount,
        contact_name: user?.name || 'Test User',
        contact_email: user?.email || 'test@example.com',
        contact_phone: '1234567890',
        special_requests: 'This is a test tour booking',
        language_preference: 'English',
        booking_type: 'custom'
      } : null,

      event: providerData.event_manager ? {
        event_id: '507f1f77bcf86cd799439014', // Mock event ID
        number_of_tickets: testConfig.testQuantity,
        contact_name: user?.name || 'Test User',
        contact_email: user?.email || 'test@example.com',
        contact_phone: '1234567890',
        special_requests: 'This is a test event booking',
        ticket_type: 'standard'
      } : null,

      hotel: providerData.hotel_manager ? {
        hotel_manager_id: providerData.hotel_manager._id,
        booking_type: 'room',
        rooms: [{
          room_id: '507f1f77bcf86cd799439016', // Mock room ID
          quantity: 1
        }],
        check_in_date: tomorrow.toISOString().split('T')[0],
        check_out_date: dayAfter.toISOString().split('T')[0],
        number_of_guests: testConfig.testGuestCount,
        number_of_adults: testConfig.testGuestCount,
        number_of_children: 0,
        primary_guest: {
          name: user?.name || 'Test User',
          email: user?.email || 'test@example.com',
          phone: '1234567890'
        },
        special_requests: 'This is a test hotel booking'
      } : null
    };
  };

  // Test individual booking type
  const testBookingType = async (type, bookingData, apiFunction) => {
    if (!bookingData) {
      addResult(`${type} Booking`, false, `No ${type} provider found for testing`);
      return false;
    }

    try {
      setTestStep(`Testing ${type} booking...`);
      const response = await apiFunction(bookingData);
      
      if (response.success) {
        addResult(
          `${type} Booking`, 
          true, 
          'Booking created successfully',
          { bookingId: response.data?._id || response.data?.booking?._id }
        );
        return true;
      } else {
        addResult(`${type} Booking`, false, response.message || 'Unknown error');
        return false;
      }
    } catch (error) {
      addResult(`${type} Booking`, false, `Error: ${error.message}`);
      return false;
    }
  };

  // Run comprehensive booking tests
  const runBookingTests = async () => {
    if (!user || user.role !== 'tourist') {
      addResult('Authentication', false, 'Please login as a tourist to run booking tests');
      return;
    }

    setLoading(true);
    setTestResults([]);
    setTestStep('Starting booking tests...');

    try {
      // Step 1: Search for providers (if enabled)
      let providerData = {};
      if (testConfig.useRealProviders) {
        providerData = await searchForProviders() || {};
      } else {
        // Use mock provider IDs
        providerData = {
          food_provider: { _id: '507f1f77bcf86cd799439011' },
          tour_guide: { _id: '507f1f77bcf86cd799439013' },
          event_manager: { _id: '507f1f77bcf86cd799439015' },
          hotel_manager: { _id: '507f1f77bcf86cd799439017' }
        };
        addResult('Provider Setup', true, 'Using mock provider IDs for testing');
      }

      // Step 2: Generate test data
      const testData = generateTestData(providerData);

      // Step 3: Test each booking type
      const bookingTests = [
        { type: 'Food', data: testData.food, api: foodBookingAPI.createBooking },
        { type: 'Tour', data: testData.tour, api: tourGuideBookingAPI.createBooking },
        { type: 'Event', data: testData.event, api: eventBookingAPI.createBooking },
        { type: 'Hotel', data: testData.hotel, api: hotelBookingAPI.createBooking }
      ];

      const results = [];
      for (const test of bookingTests) {
        const result = await testBookingType(test.type, test.data, test.api);
        results.push(result);
        // Small delay between tests
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Step 4: Summary
      const successCount = results.filter(r => r).length;
      const totalTests = results.length;
      
      addResult(
        'Test Summary', 
        successCount === totalTests, 
        `${successCount}/${totalTests} booking types tested successfully`
      );

      if (successCount > 0) {
        addResult(
          'Next Steps', 
          true, 
          'Login as providers to check if bookings appear in their dashboards'
        );
      }

    } catch (error) {
      addResult('Test Execution', false, `Unexpected error: ${error.message}`);
    } finally {
      setLoading(false);
      setTestStep('');
    }
  };

  // Test dashboard data retrieval (for providers)
  const testProviderDashboard = async () => {
    if (!user || !['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'].includes(user.role)) {
      addResult('Dashboard Test', false, 'Please login as a provider to test dashboard data');
      return;
    }

    setLoading(true);
    setTestResults([]);
    setTestStep('Testing provider dashboard...');

    try {
      let response;
      const providerType = user.role;

      switch (providerType) {
        case 'food_provider':
          response = await foodBookingAPI.getProviderBookings();
          break;
        case 'tour_guide':
          response = await tourGuideBookingAPI.getGuideBookings();
          break;
        case 'event_manager':
          response = await eventBookingAPI.getManagerBookings();
          break;
        case 'hotel_manager':
          response = await hotelBookingAPI.getManagerBookings();
          break;
        default:
          throw new Error('Unsupported provider type');
      }

      if (response.success) {
        const bookings = response.data?.bookings || response.data || [];
        addResult(
          'Dashboard Data', 
          true, 
          `Successfully retrieved ${bookings.length} bookings`,
          { bookingCount: bookings.length, bookings: bookings.slice(0, 3) }
        );
      } else {
        addResult('Dashboard Data', false, response.message || 'Failed to retrieve bookings');
      }

    } catch (error) {
      addResult('Dashboard Test', false, `Error: ${error.message}`);
    } finally {
      setLoading(false);
      setTestStep('');
    }
  };

  // Clear test results
  const clearResults = () => {
    setTestResults([]);
  };

  // Export test results
  const exportResults = () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      user: user ? { name: user.name, email: user.email, role: user.role } : null,
      testConfig,
      results: testResults
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-test-results-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
        <h3 className="text-lg font-semibold mb-4">Booking System Test</h3>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">Please login to run booking tests.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Booking System Test</h3>
        <div className="text-sm text-gray-600">
          Logged in as: <span className="font-medium">{user.name}</span> ({user.role})
        </div>
      </div>

      {/* Test Configuration */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-semibold mb-3">Test Configuration</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={testConfig.useRealProviders}
                onChange={(e) => setTestConfig(prev => ({ ...prev, useRealProviders: e.target.checked }))}
                className="mr-2"
              />
              Use real providers (search database)
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Test Quantity</label>
            <input
              type="number"
              min="1"
              max="5"
              value={testConfig.testQuantity}
              onChange={(e) => setTestConfig(prev => ({ ...prev, testQuantity: parseInt(e.target.value) }))}
              className="w-full px-2 py-1 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Guest Count</label>
            <input
              type="number"
              min="1"
              max="10"
              value={testConfig.testGuestCount}
              onChange={(e) => setTestConfig(prev => ({ ...prev, testGuestCount: parseInt(e.target.value) }))}
              className="w-full px-2 py-1 border rounded"
            />
          </div>
        </div>
      </div>

      {/* Test Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
        {user.role === 'tourist' && (
          <button
            onClick={runBookingTests}
            disabled={loading}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test All Bookings'}
          </button>
        )}

        {['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'].includes(user.role) && (
          <button
            onClick={testProviderDashboard}
            disabled={loading}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test Dashboard Data'}
          </button>
        )}

        <button
          onClick={clearResults}
          className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
        >
          Clear Results
        </button>

        {testResults.length > 0 && (
          <button
            onClick={exportResults}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
          >
            Export Results
          </button>
        )}
      </div>

      {/* Current Test Step */}
      {testStep && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
            <span className="text-blue-800">{testStep}</span>
          </div>
        </div>
      )}

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">Test Results</h4>
            <div className="text-sm text-gray-600">
              {testResults.filter(r => r.success).length}/{testResults.length} passed
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2">
            {testResults.map((result) => (
              <div
                key={result.id}
                className={`p-3 rounded-lg border ${
                  result.success 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={result.success ? 'text-green-600' : 'text-red-600'}>
                      {result.success ? '✅' : '❌'}
                    </span>
                    <span className="font-medium">{result.type}</span>
                  </div>
                  <span className="text-xs text-gray-500">{result.timestamp}</span>
                </div>
                <p className="text-sm mt-1">{result.message}</p>
                {result.details && (
                  <div className="mt-2 text-xs bg-white bg-opacity-50 rounded p-2">
                    <pre>{JSON.stringify(result.details, null, 2)}</pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold mb-2">Testing Instructions:</h4>
        <div className="text-sm space-y-1">
          {user.role === 'tourist' ? (
            <>
              <p>• Click "Test All Bookings" to create test bookings for all provider types</p>
              <p>• After successful bookings, login as providers to verify bookings appear in their dashboards</p>
              <p>• Check that booking details match the submitted data</p>
            </>
          ) : (
            <>
              <p>• Click "Test Dashboard Data" to verify your bookings are loading correctly</p>
              <p>• This will show how many bookings are in your dashboard</p>
              <p>• Login as a tourist to create test bookings first</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingSystemTest;