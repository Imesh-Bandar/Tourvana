# Frontend API Fix - Tourvana

## Issue
The `BookingManagement.jsx` component was trying to use `api.get()`, `api.put()`, and `api.delete()` methods that didn't exist in the API service layer, causing the error:

```
Error fetching bookings: TypeError: api.get is not a function
```

## Root Cause
The `/workspace/frontend/src/services/api.js` file only exported specific API collections (`authAPI`, `profileAPI`, `adminAPI`, etc.) but didn't provide generic HTTP methods that could be used directly.

## Solution

### 1. Added Generic HTTP Methods
Created a comprehensive `api` object with generic HTTP methods:

```javascript
const api = {
  get: async (endpoint, options = {}) => { ... },
  post: async (endpoint, data = {}, options = {}) => { ... },
  put: async (endpoint, data = {}, options = {}) => { ... },
  delete: async (endpoint, options = {}) => { ... },
  patch: async (endpoint, data = {}, options = {}) => { ... },
  
  // Include all API collections for convenience
  auth: authAPI,
  profile: profileAPI,
  admin: adminAPI,
  foodProvider: foodProviderAPI,
  search: searchAPI,
  booking: bookingAPI,
};
```

### 2. Added Booking API Collection
Created a dedicated `bookingAPI` collection with all booking-related endpoints:

```javascript
export const bookingAPI = {
  // Create a new booking
  createBooking: async (bookingData) => { ... },
  
  // Get tourist bookings
  getTouristBookings: async (params = {}) => { ... },
  
  // Get provider bookings
  getProviderBookings: async (params = {}) => { ... },
  
  // Get booking details by ID
  getBookingDetails: async (bookingId) => { ... },
  
  // Confirm booking (Provider)
  confirmBooking: async (bookingId, data) => { ... },
  
  // Reject booking (Provider)
  rejectBooking: async (bookingId, data) => { ... },
  
  // Cancel booking (Tourist or Provider)
  cancelBooking: async (bookingId, data = {}) => { ... },
  
  // Get provider statistics
  getProviderStats: async (params = {}) => { ... },
  
  // Legacy provider booking routes
  getProviderBookingsLegacy: async (params = {}) => { ... },
  approveBooking: async (bookingId, data) => { ... },
  rejectBookingLegacy: async (bookingId, data) => { ... },
  getBookingStatsLegacy: async () => { ... },
};
```

## Features of the Generic API Methods

### 1. **api.get(endpoint, options)**
- Automatically handles query parameters from `options.params`
- Default authentication enabled (can be disabled with `auth: false`)
- Example:
  ```javascript
  const response = await api.get('/bookings/tourist', { 
    params: { status: 'pending' } 
  });
  ```

### 2. **api.post(endpoint, data, options)**
- Automatically stringifies data to JSON
- Includes authentication by default
- Example:
  ```javascript
  const response = await api.post('/bookings/create', {
    provider_id: '123',
    service_date: '2025-10-01'
  });
  ```

### 3. **api.put(endpoint, data, options)**
- Updates resources
- Automatically handles JSON serialization
- Example:
  ```javascript
  const response = await api.put('/bookings/123/confirm', {
    final_cost: 100,
    provider_response: 'Confirmed!'
  });
  ```

### 4. **api.delete(endpoint, options)**
- Deletes resources
- Example:
  ```javascript
  const response = await api.delete('/bookings/123/cancel');
  ```

### 5. **api.patch(endpoint, data, options)**
- Partial updates
- Example:
  ```javascript
  const response = await api.patch('/bookings/123', {
    status: 'completed'
  });
  ```

## Usage Examples

### Using Generic Methods
```javascript
import api from '../../services/api';

// GET request with query params
const bookings = await api.get('/api/v1/bookings/tourist', {
  params: { status: 'pending', page: 1 }
});

// POST request
const newBooking = await api.post('/api/v1/bookings/create', {
  provider_id: '123',
  service_date: '2025-10-01'
});

// PUT request
await api.put('/api/v1/bookings/123/confirm', {
  final_cost: 100
});

// DELETE request
await api.delete('/api/v1/bookings/123/cancel');
```

### Using Specific API Collections
```javascript
import { bookingAPI } from '../../services/api';

// Get tourist bookings
const bookings = await bookingAPI.getTouristBookings({ 
  status: 'pending' 
});

// Confirm booking
await bookingAPI.confirmBooking('123', {
  final_cost: 100,
  provider_response: 'Confirmed!'
});

// Get provider stats
const stats = await bookingAPI.getProviderStats();
```

### Using Nested API Collections
```javascript
import api from '../../services/api';

// Access via nested properties
const bookings = await api.booking.getTouristBookings();
const profile = await api.profile.getProfile();
const providers = await api.search.searchProviders({ type: 'tour_guide' });
```

## Authentication

All methods include authentication by default. The API automatically:
1. Retrieves the token from `localStorage.getItem('token')`
2. Adds it to the `Authorization` header as `Bearer ${token}`
3. Can be disabled per request with `auth: false` option

## Error Handling

The API includes built-in error handling:
```javascript
try {
  const response = await api.get('/some/endpoint');
  console.log(response.data);
} catch (error) {
  console.error('API Error:', error.message);
  // Error is already logged in the API service
}
```

## File Modified
- `/workspace/frontend/src/services/api.js`

## Changes Summary
1. ✅ Added generic HTTP methods (`get`, `post`, `put`, `delete`, `patch`)
2. ✅ Created `bookingAPI` collection with all booking endpoints
3. ✅ Maintained backward compatibility with existing API collections
4. ✅ Included all API collections as nested properties on the main `api` object
5. ✅ Added automatic query parameter handling
6. ✅ Added default authentication for all requests
7. ✅ Proper error handling and logging

## Testing the Fix

The `BookingManagement.jsx` component now works correctly with:
```javascript
import api from '../../services/api';

// This now works!
const response = await api.get('/api/v1/provider-bookings/tourist/my-bookings');
await api.put('/api/v1/provider-bookings/123/approve', data);
await api.delete('/api/v1/provider-bookings/123/cancel');
```

## Benefits
1. **Flexibility**: Can use either generic methods or specific API collections
2. **Type Safety**: Clear method signatures for better IDE support
3. **Consistency**: All API calls follow the same pattern
4. **Maintainability**: Easy to add new endpoints
5. **Backward Compatible**: Existing code using `authAPI`, `profileAPI`, etc. still works
6. **Convenience**: Access all APIs through a single import

## Status: ✅ Fixed
The frontend API service now provides both generic HTTP methods and specific API collections, resolving the `api.get is not a function` error.