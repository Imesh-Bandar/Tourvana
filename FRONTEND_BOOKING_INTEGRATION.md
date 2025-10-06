# Frontend Booking Dashboard Integration Guide

## Overview

This guide explains how to integrate the booking dashboard components into your React application. The system provides a complete booking management interface for both tourists and providers.

## Components Structure

```
src/components/
├── BookingDashboard.jsx      # Main dashboard component
├── BookingCard.jsx           # Individual booking display
├── BookingActionModal.jsx    # Action confirmation modals
├── BookingStats.jsx          # Statistics display
├── BookingFilters.jsx        # Filtering controls
└── LoadingSpinner.jsx        # Loading indicator
```

## Installation & Setup

### 1. Add Components to Your Project

Copy all the booking dashboard components to your `src/components/` directory:

```bash
# Copy components
cp frontend/src/components/Booking*.jsx your-project/src/components/
cp frontend/src/components/LoadingSpinner.jsx your-project/src/components/
```

### 2. Update Your Router

Add the booking dashboard route to your application:

```jsx
// App.jsx or your main router file
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import BookingDashboard from './components/BookingDashboard';

function App() {
  return (
    <Router>
      <Routes>
        {/* Your existing routes */}
        <Route path="/bookings" element={<BookingDashboard />} />
        <Route path="/dashboard/bookings" element={<BookingDashboard />} />
      </Routes>
    </Router>
  );
}
```

### 3. Navigation Integration

Add booking dashboard links to your navigation:

```jsx
// Navigation component
import { useAuth } from '../context/AuthContext';

const Navigation = () => {
  const { user } = useAuth();
  
  const isProvider = ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager']
    .includes(user?.primary_role);

  return (
    <nav>
      {/* Your existing navigation */}
      <Link 
        to="/bookings" 
        className="nav-link"
      >
        {isProvider ? 'Manage Bookings' : 'My Bookings'}
      </Link>
    </nav>
  );
};
```

## Component Usage

### Basic Usage

```jsx
import BookingDashboard from './components/BookingDashboard';

function BookingsPage() {
  return (
    <div>
      <BookingDashboard />
    </div>
  );
}
```

### Custom Wrapper

```jsx
import BookingDashboard from './components/BookingDashboard';
import PageLayout from './layouts/PageLayout';

function BookingsPage() {
  return (
    <PageLayout>
      <div className="container mx-auto">
        <BookingDashboard />
      </div>
    </PageLayout>
  );
}
```

## API Configuration

### Environment Variables

Set up your API base URL:

```javascript
// .env
REACT_APP_API_URL=http://localhost:8085
```

### API Service

Create an API service for booking operations:

```javascript
// src/services/bookingApi.js
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8085';

export const bookingApi = {
  // Dashboard endpoints
  getTouristDashboard: () => 
    fetch(`${API_BASE}/api/v1/unified-bookings/tourist/dashboard`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    }),

  getProviderDashboard: () =>
    fetch(`${API_BASE}/api/v1/unified-bookings/provider/dashboard`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    }),

  // Booking actions
  performBookingAction: (bookingType, bookingId, action, data) =>
    fetch(`${API_BASE}/api/v1/booking-actions/${bookingType}/${bookingId}/${action}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    }),

  // Get all bookings with filters
  getAllBookings: (userType, filters = {}) => {
    const queryParams = new URLSearchParams(filters);
    return fetch(`${API_BASE}/api/v1/unified-bookings/${userType}/all?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
  }
};
```

## Customization

### Styling

The components use Tailwind CSS classes. To customize:

```jsx
// Custom styles example
const customStyles = {
  card: "bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow",
  button: "px-4 py-2 rounded-md font-medium transition-colors",
  primaryButton: "bg-blue-600 text-white hover:bg-blue-700",
  dangerButton: "bg-red-600 text-white hover:bg-red-700"
};

// Apply to components
<BookingCard className={customStyles.card} />
```

### Icons and Emojis

Customize booking type icons:

```javascript
// Custom icon mapping
const customIcons = {
  tour_guide: '🧭',
  food_menu: '🍽️', 
  food_package: '🥡',
  event_ticket: '🎟️',
  hotel: '🏨'
};
```

### Status Colors

Customize status color schemes:

```javascript
const customStatusColors = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  // ... other statuses
};
```

## Error Handling

### Global Error Handler

```jsx
// src/hooks/useErrorHandler.js
import { useState } from 'react';

export const useErrorHandler = () => {
  const [error, setError] = useState(null);

  const handleError = (error) => {
    console.error('API Error:', error);
    setError(error.message || 'An error occurred');
    
    // Optional: Show toast notification
    // toast.error(error.message);
  };

  const clearError = () => setError(null);

  return { error, handleError, clearError };
};
```

### Component Error Boundaries

```jsx
// src/components/ErrorBoundary.jsx
import React from 'react';

class BookingErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Booking Dashboard Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Something went wrong
          </h2>
          <p className="text-gray-600 mb-4">
            Unable to load booking dashboard
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage
<BookingErrorBoundary>
  <BookingDashboard />
</BookingErrorBoundary>
```

## Performance Optimization

### Lazy Loading

```jsx
import { lazy, Suspense } from 'react';
import LoadingSpinner from './components/LoadingSpinner';

const BookingDashboard = lazy(() => import('./components/BookingDashboard'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <BookingDashboard />
    </Suspense>
  );
}
```

### Memoization

```jsx
import { memo, useMemo } from 'react';

const BookingCard = memo(({ booking, isProvider, onAction }) => {
  const availableActions = useMemo(() => {
    // Calculate available actions based on booking status
    return getAvailableActions(booking, isProvider);
  }, [booking.status, isProvider]);

  // Component implementation
});
```

### Data Caching

```jsx
// src/hooks/useBookingCache.js
import { useState, useEffect } from 'react';

export const useBookingCache = (cacheKey, fetchFunction) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cachedData = localStorage.getItem(cacheKey);
    const cacheTime = localStorage.getItem(`${cacheKey}_time`);
    
    // Use cached data if less than 5 minutes old
    if (cachedData && cacheTime && Date.now() - parseInt(cacheTime) < 300000) {
      setData(JSON.parse(cachedData));
      setLoading(false);
      return;
    }

    // Fetch fresh data
    fetchFunction()
      .then(response => response.json())
      .then(result => {
        setData(result.data);
        localStorage.setItem(cacheKey, JSON.stringify(result.data));
        localStorage.setItem(`${cacheKey}_time`, Date.now().toString());
        setLoading(false);
      })
      .catch(error => {
        console.error('Cache fetch error:', error);
        setLoading(false);
      });
  }, [cacheKey, fetchFunction]);

  return { data, loading };
};
```

## Notifications

### Toast Notifications

```jsx
// Using react-hot-toast
import toast from 'react-hot-toast';

const handleBookingAction = async (bookingId, bookingType, action, data) => {
  try {
    const response = await bookingApi.performBookingAction(bookingType, bookingId, action, data);
    
    if (response.ok) {
      toast.success(`Booking ${action}ed successfully!`);
      // Refresh data
      await fetchDashboardData();
    } else {
      throw new Error('Action failed');
    }
  } catch (error) {
    toast.error(`Failed to ${action} booking`);
  }
};
```

### Real-time Updates

```jsx
// Using WebSocket for real-time updates
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const useBookingUpdates = (onUpdate) => {
  const { user } = useAuth();

  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8085/bookings/${user.id}`);
    
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      onUpdate(update);
    };

    return () => ws.close();
  }, [user.id, onUpdate]);
};
```

## Testing

### Component Testing

```jsx
// BookingDashboard.test.jsx
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import BookingDashboard from './BookingDashboard';

const mockUser = {
  id: '1',
  primary_role: 'tourist'
};

test('renders tourist dashboard', async () => {
  render(
    <AuthProvider value={{ user: mockUser }}>
      <BookingDashboard />
    </AuthProvider>
  );

  await waitFor(() => {
    expect(screen.getByText('My Bookings')).toBeInTheDocument();
  });
});
```

### API Testing

```javascript
// Mock API responses for testing
const mockBookingData = {
  success: true,
  data: {
    recent_bookings: [
      {
        _id: '1',
        booking_type: 'tour_guide',
        booking_number: 'TG123',
        status: 'pending',
        total_amount: 150
      }
    ],
    statistics: {
      tour_guide: { total: 1, pending: 1 }
    },
    overall_stats: {
      total_bookings: 1,
      pending_bookings: 1
    }
  }
};
```

## Deployment Considerations

### Environment Configuration

```javascript
// Production API configuration
const API_CONFIG = {
  development: 'http://localhost:8085',
  staging: 'https://api-staging.yourdomain.com',
  production: 'https://api.yourdomain.com'
};

const API_BASE = API_CONFIG[process.env.NODE_ENV] || API_CONFIG.development;
```

### Build Optimization

```javascript
// webpack.config.js - Code splitting for booking components
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        bookings: {
          test: /[\\/]components[\\/]Booking/,
          name: 'bookings',
          chunks: 'all',
        },
      },
    },
  },
};
```

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify token is stored correctly
   - Check token expiration
   - Ensure proper Authorization header format

2. **API Connection Issues**
   - Verify API_BASE URL is correct
   - Check CORS configuration
   - Ensure backend server is running

3. **Component Rendering Issues**
   - Verify all dependencies are installed
   - Check for missing AuthContext
   - Ensure proper component imports

4. **Action Failures**
   - Verify user permissions
   - Check booking status allows action
   - Validate request payload format

### Debug Mode

```jsx
// Enable debug mode for development
const DEBUG_MODE = process.env.NODE_ENV === 'development';

if (DEBUG_MODE) {
  console.log('Booking data:', dashboardData);
  console.log('User role:', user?.primary_role);
  console.log('Available actions:', availableActions);
}
```

## Support

For additional help:
1. Check the API documentation in `BOOKING_DASHBOARD_API_GUIDE.md`
2. Review component prop types and interfaces
3. Test API endpoints using the test server
4. Check browser console for error details
5. Verify authentication and permissions