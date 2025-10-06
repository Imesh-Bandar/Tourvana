/**
 * ADD THESE ROUTES TO YOUR App.jsx FILE
 * 
 * Copy and paste the imports and routes below into your App.jsx
 */

// ==================== STEP 1: ADD THESE IMPORTS ====================
// Add to your imports section at the top of App.jsx:

import FoodMenuBookingPage from './pages/Booking/FoodMenuBookingPage';
import FoodPackageBookingPage from './pages/Booking/FoodPackageBookingPage';
import EventTicketBookingPage from './pages/Booking/EventTicketBookingPage';


// ==================== STEP 2: ADD THESE ROUTES ====================
// Add inside your <Routes> component:

{/* New Booking Routes - Add these */}
<Route path="/book-food-menu" element={<FoodMenuBookingPage />} />
<Route path="/book-food-package" element={<FoodPackageBookingPage />} />
<Route path="/book-event-tickets" element={<EventTicketBookingPage />} />


// ==================== COMPLETE EXAMPLE ====================
// Here's what your App.jsx might look like:

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Existing imports...
import HomePage from './pages/Home/HomePage';
import TouristDashboard from './pages/Tourist/TouristDashboard';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import EventManagerDashboard from './pages/EventManager/EventManagerDashboard';

// NEW: Add these booking page imports
import FoodMenuBookingPage from './pages/Booking/FoodMenuBookingPage';
import FoodPackageBookingPage from './pages/Booking/FoodPackageBookingPage';
import EventTicketBookingPage from './pages/Booking/EventTicketBookingPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Existing routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/tourist/dashboard" element={<TouristDashboard />} />
          <Route path="/food-provider/dashboard" element={<FoodProviderDashboard />} />
          <Route path="/event-manager/dashboard" element={<EventManagerDashboard />} />
          
          {/* NEW: Add these booking routes */}
          <Route path="/book-food-menu" element={<FoodMenuBookingPage />} />
          <Route path="/book-food-package" element={<FoodPackageBookingPage />} />
          <Route path="/book-event-tickets" element={<EventTicketBookingPage />} />
          
          {/* Other existing routes... */}
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;


// ==================== USAGE IN YOUR PAGES ====================

// Example 1: Using BookingButton component
import BookingButton from '../components/Booking/BookingButton';

<BookingButton
  serviceType="food_menu"
  serviceData={menuItem}
  providerId={menuItem.provider_id}
  disabled={!menuItem.is_available}
/>


// Example 2: Using Card components
import FoodMenuItemCard from '../components/Cards/FoodMenuItemCard';
import FoodPackageCard from '../components/Cards/FoodPackageCard';
import EventCard from '../components/Cards/EventCard';

// In your browse/listing pages:
{menuItems.map(item => (
  <FoodMenuItemCard
    key={item._id}
    item={item}
    providerId={item.provider_id}
  />
))}

{packages.map(pkg => (
  <FoodPackageCard
    key={pkg._id}
    packageData={pkg}
    providerId={pkg.provider_id}
  />
))}

{events.map(event => (
  <EventCard
    key={event._id}
    event={event}
  />
))}


// Example 3: Manual navigation to booking form
import { useNavigate } from 'react-router-dom';

const YourComponent = () => {
  const navigate = useNavigate();

  const handleBookMenuItem = (menuItem, providerId) => {
    navigate('/book-food-menu', {
      state: {
        serviceData: menuItem,
        providerId: providerId
      }
    });
  };

  const handleBookPackage = (packageData, providerId) => {
    navigate('/book-food-package', {
      state: {
        serviceData: packageData,
        providerId: providerId
      }
    });
  };

  const handleBookEvent = (event) => {
    navigate('/book-event-tickets', {
      state: {
        serviceData: event,
        providerId: event.organizer_id
      }
    });
  };

  // ... rest of your component
};


// ==================== DASHBOARD API USAGE ====================

// Tourist Dashboard - Get ALL bookings
import { unifiedBookingAPI } from '../../services/api';

const fetchBookings = async () => {
  const response = await unifiedBookingAPI.getAllTouristBookings({
    status: 'all',
    page: 1,
    limit: 50
  });
  
  if (response.success) {
    setBookings(response.data.bookings);
    // response.data.statistics has counts by type and status
  }
};


// Provider Dashboard - Get ALL provider bookings
const fetchProviderOrders = async () => {
  const response = await unifiedBookingAPI.getAllProviderBookings({
    status: 'pending'
  });
  
  if (response.success) {
    setOrders(response.data.bookings);
    // Automatically filtered by provider_id and role!
  }
};


// Specific booking type - Food Menu orders only
const fetchFoodMenuOrders = async () => {
  const response = await foodMenuBookingAPI.getProviderBookings();
  if (response.success) {
    setOrders(response.data.bookings);
  }
};


// ==================== THAT'S IT! ====================
// You're ready to go! Just add the routes and start testing.
