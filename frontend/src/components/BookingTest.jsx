import React, { useState } from 'react';
import { foodBookingAPI, eventBookingAPI, hotelBookingAPI, tourGuideBookingAPI } from '../services/api';

const BookingTest = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const testBookingCreation = async () => {
    setLoading(true);
    setTestResults([]);
    const results = [];

    // Test Food Booking
    try {
      const foodBookingData = {
        // NOTE: Replace with a real provider_id before running in production
        provider_id: '',
        items: [{
          // Replace with a real menu_item_id
          menu_item_id: '',
          quantity: 2,
          special_instructions: 'Test instructions'
        }],
        service_type: 'delivery',
        delivery_address: 'Test Address',
        delivery_time: '12:00',
        contact_name: 'Test User',
        contact_email: 'test@example.com',
        contact_phone: '1234567890',
        special_requests: 'Test request',
        booking_date: new Date().toISOString().split('T')[0]
      };

      const foodResponse = await foodBookingAPI.createBooking(foodBookingData);
      results.push({
        type: 'Food Booking',
        success: foodResponse.success,
        message: foodResponse.message || 'Success',
        error: null
      });
    } catch (error) {
      results.push({
        type: 'Food Booking',
        success: false,
        message: 'Failed',
        error: error.message
      });
    }

    // Test Tour Guide Booking
    try {
      const tourBookingData = {
        // Replace with a real tour_guide_id
        tour_guide_id: '',
        destination: 'Test Destination',
        tour_date: new Date().toISOString().split('T')[0],
        number_of_people: 2,
        contact_name: 'Test User',
        contact_email: 'test@example.com',
        contact_phone: '1234567890',
        special_requests: 'Test request',
        language_preference: 'English',
        booking_type: 'custom'
      };

      const tourResponse = await tourGuideBookingAPI.createBooking(tourBookingData);
      results.push({
        type: 'Tour Guide Booking',
        success: tourResponse.success,
        message: tourResponse.message || 'Success',
        error: null
      });
    } catch (error) {
      results.push({
        type: 'Tour Guide Booking',
        success: false,
        message: 'Failed',
        error: error.message
      });
    }

    // Test Event Booking
    try {
      const eventBookingData = {
        // Replace with a real event_id
        event_id: '',
        number_of_tickets: 2,
        contact_name: 'Test User',
        contact_email: 'test@example.com',
        contact_phone: '1234567890',
        special_requests: 'Test request',
        ticket_type: 'standard'
      };

      const eventResponse = await eventBookingAPI.createBooking(eventBookingData);
      results.push({
        type: 'Event Booking',
        success: eventResponse.success,
        message: eventResponse.message || 'Success',
        error: null
      });
    } catch (error) {
      results.push({
        type: 'Event Booking',
        success: false,
        message: 'Failed',
        error: error.message
      });
    }

    // Test Hotel Booking
    try {
      const hotelBookingData = {
        // Replace with a real hotel_manager_id
        hotel_manager_id: '',
        booking_type: 'room',
        rooms: [{
          // Replace with a real room_id
          room_id: '',
          quantity: 1
        }],
        check_in_date: new Date().toISOString().split('T')[0],
        check_out_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        number_of_guests: 2,
        number_of_adults: 2,
        number_of_children: 0,
        primary_guest: {
          name: 'Test User',
          email: 'test@example.com',
          phone: '1234567890'
        },
        special_requests: 'Test request'
      };

      const hotelResponse = await hotelBookingAPI.createBooking(hotelBookingData);
      results.push({
        type: 'Hotel Booking',
        success: hotelResponse.success,
        message: hotelResponse.message || 'Success',
        error: null
      });
    } catch (error) {
      results.push({
        type: 'Hotel Booking',
        success: false,
        message: 'Failed',
        error: error.message
      });
    }

    setTestResults(results);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl mx-auto">
      <h3 className="text-lg font-semibold mb-4">Booking API Test</h3>
      
      <button
        onClick={testBookingCreation}
        disabled={loading}
        className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 mb-4"
      >
        {loading ? 'Testing...' : 'Test All Booking APIs'}
      </button>

      {testResults.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold">Test Results:</h4>
          {testResults.map((result, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border ${
                result.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={result.success ? 'text-green-600' : 'text-red-600'}>
                  {result.success ? '✅' : '❌'}
                </span>
                <span className="font-medium">{result.type}</span>
              </div>
              <p className="text-sm mt-1">{result.message}</p>
              {result.error && (
                <p className="text-sm text-red-600 mt-1">Error: {result.error}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold mb-2">Expected Behavior:</h4>
        <ul className="text-sm space-y-1">
          <li>• All booking APIs should create records in the database</li>
          <li>• Bookings should appear in respective provider dashboards</li>
          <li>• Proper error handling for invalid data</li>
          <li>• Authentication required for all endpoints</li>
        </ul>
      </div>
    </div>
  );
};

export default BookingTest;