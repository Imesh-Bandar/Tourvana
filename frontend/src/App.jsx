 


import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';

// Pages
import HomePage from './pages/Home/HomePage';
import HomePageNew from './pages/Home/HomePageNew';
import LandingPage fro


import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';

// Pages
import HomePage from './pages/Home/HomePage';
import HomePageNew from './pages/Home/HomePageNew';
import LandingPage from './pages/Home/LandingPage';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';
import SignInPage from './pages/Auth/SignInPage';
import SignUpPage from './pages/Auth/SignUpPage';

// Provider Pages
import ProviderListingPage from './pages/Providers/ProviderListingPage';
import ProviderDetailsPage from './pages/Providers/ProviderDetailsPage';
import ProviderProfilePage from './pages/Providers/ProviderProfilePage';
import BookingPage from './pages/Booking/BookingPage';

// Browse Pages
// import FoodBrowsePage from './pages/Browse/FoodBrowsePage';
// import EventsBrowsePage from './pages/Browse/EventsBrowsePage';
// import HotelsBrowsePage from './pages/Browse/HotelsBrowsePage';

// Admin
import AdminDashboard from './pages/Admin/AdminDashboard';

// Dashboard Pages
import TouristDashboard from './pages/Tourist/TouristDashboard';
import BookServicePage from './pages/Tourist/BookServicePage';
import TourGuideDashboard from './pages/TourGuide/TourGuideDashboard';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import EventManagerDashboard from './pages/EventManager/EventManagerDashboard';
import HotelManagerDashboard from './pages/HotelManager/HotelManagerDashboard';

// Profile Pages
import TouristProfile from './pages/Profile/TouristProfile';
import TourGuideProfile from './pages/Profile/TourGuideProfile';
import FoodProviderProfile from './pages/Profile/FoodProviderProfile';
import EventManagerProfile from './pages/Profile/EventManagerProfile';
import HotelManagerProfile from './pages/Profile/HotelManagerProfile';

 

// Booking Pages
import CreateBookingPage from './pages/Booking/CreateBookingPage';
import FoodOrderPage from './pages/Booking/FoodOrderPage';
import EventBookingPage from './pages/Booking/EventBookingPage';
import HotelBookingPage from './pages/Booking/HotelBookingPage';

// Food Pages
import FoodPackagesPage from './pages/Food/FoodPackagesPage';
import BookingRedirect from './components/Booking/BookingRedirect';

// Browse Pages
import FoodBrowsePage from './pages/Browse/FoodBrowsePage';
import EventsBrowsePage from './pages/Browse/EventsBrowsePage';
import HotelsBrowsePage from './pages/Browse/HotelsBrowsePage';
import ToursBrowsePage from './pages/Browse/ToursBrowsePage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <HeaderComponent />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePageNew />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          
          {/* Browse Routes - Public */}
          <Route path="/browse/food" element={<FoodBrowsePage />} />
          <Route path="/browse/events" element={<EventsBrowsePage />} />
          <Route path="/browse/hotels" element={<HotelsBrowsePage />} />
          <Route path="/browse/tours" element={<ProviderListingPage />} />
          
          {/* Provider Routes */}
          <Route path="/providers" element={<ProviderListingPage />} />
          <Route path="/providers/:id" element={<ProviderDetailsPage />} />
          <Route path="/provider/:providerId" element={<ProviderProfilePage />} />
          <Route path="/providers/:id/book" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <BookingRedirect />
            </ProtectedRoute>
          } />

          {/* Browse Routes */}
          <Route path="/browse/food" element={<FoodBrowsePage />} />
          <Route path="/browse/events" element={<EventsBrowsePage />} />
          <Route path="/browse/hotels" element={<HotelsBrowsePage />} />
          <Route path="/browse/tours" element={<ToursBrowsePage />} />
          
          {/* Food Routes */}
          <Route path="/food-packages" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <FoodPackagesPage />
            </ProtectedRoute>
          } />

          {/* Booking Routes */}
          <Route 
            path="/booking/:providerId" 
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookingRedirect />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/booking/create"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <CreateBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/food-order"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <FoodOrderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/event-booking"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <EventBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/hotel-booking"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <HotelBookingPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Tourist Routes */}
          <Route
            path="/tourist/dashboard"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tourist/book-service"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookServicePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tourist/profile"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristProfile />
              </ProtectedRoute>
            }
          />

          {/* Tour Guide Routes */}
          <Route
            path="/tour-guide/dashboard"
            element={
              <ProtectedRoute allowedRoles={['tour_guide']}>
                <TourGuideDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tour-guide/profile"
            element={
              <ProtectedRoute allowedRoles={['tour_guide']}>
                <TourGuideProfile />
              </ProtectedRoute>
            }
          />

          {/* Food Provider Routes */}
          <Route
            path="/food-provider/dashboard"
            element={
              <ProtectedRoute allowedRoles={['food_provider']}>
                <FoodProviderDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/food-provider/profile"
            element={
              <ProtectedRoute allowedRoles={['food_provider']}>
                <FoodProviderProfile />
              </ProtectedRoute>
            }
          />

          {/* Event Manager Routes */}
          <Route
            path="/event-manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={['event_manager']}>
                <EventManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/event-manager/profile"
            element={
              <ProtectedRoute allowedRoles={['event_manager']}>
                <EventManagerProfile />
              </ProtectedRoute>
            }
          />

          {/* Hotel Manager Routes */}
          <Route
            path="/hotel-manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hotel-manager/profile"
            element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelManagerProfile />
              </ProtectedRoute>
            }
          />

          {/* Unauthorized Route */}
          <Route path="/unauthorized" element={<div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1><p className="text-gray-600">You don't have permission to access this page.</p></div></div>} />

          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <FooterComponent />
      </Router>
    </AuthProvider>
  );
}

export default App;m './pages/Home/LandingPage';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';
import SignInPage from './pages/Auth/SignInPage';
import SignUpPage from './pages/Auth/SignUpPage';

// Provider Pages
import ProviderListingPage from './pages/Providers/ProviderListingPage';
import ProviderDetailsPage from './pages/Providers/ProviderDetailsPage';
import ProviderProfilePage from './pages/Providers/ProviderProfilePage';
import BookingPage from './pages/Booking/BookingPage';

// Browse Pages
// import FoodBrowsePage from './pages/Browse/FoodBrowsePage';
// import EventsBrowsePage from './pages/Browse/EventsBrowsePage';
// import HotelsBrowsePage from './pages/Browse/HotelsBrowsePage';

// Admin
import AdminDashboard from './pages/Admin/AdminDashboard';

// Dashboard Pages
import TouristDashboard from './pages/Tourist/TouristDashboard';
import BookServicePage from './pages/Tourist/BookServicePage';
import TourGuideDashboard from './pages/TourGuide/TourGuideDashboard';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import EventManagerDashboard from './pages/EventManager/EventManagerDashboard';
import HotelManagerDashboard from './pages/HotelManager/HotelManagerDashboard';

// Profile Pages
import TouristProfile from './pages/Profile/TouristProfile';
import TourGuideProfile from './pages/Profile/TourGuideProfile';
import FoodProviderProfile from './pages/Profile/FoodProviderProfile';
import EventManagerProfile from './pages/Profile/EventManagerProfile';
import HotelManagerProfile from './pages/Profile/HotelManagerProfile';

 

// Booking Pages
import CreateBookingPage from './pages/Booking/CreateBookingPage';
import FoodOrderPage from './pages/Booking/FoodOrderPage';
import EventBookingPage from './pages/Booking/EventBookingPage';
import HotelBookingPage from './pages/Booking/HotelBookingPage';
import BookingRedirect from './components/Booking/BookingRedirect';

// Browse Pages
import FoodBrowsePage from './pages/Browse/FoodBrowsePage';
import EventsBrowsePage from './pages/Browse/EventsBrowsePage';
import HotelsBrowsePage from './pages/Browse/HotelsBrowsePage';
import ToursBrowsePage from './pages/Browse/ToursBrowsePage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <HeaderComponent />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePageNew />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          
          {/* Browse Routes - Public */}
          <Route path="/browse/food" element={<FoodBrowsePage />} />
          <Route path="/browse/events" element={<EventsBrowsePage />} />
          <Route path="/browse/hotels" element={<HotelsBrowsePage />} />
          <Route path="/browse/tours" element={<ProviderListingPage />} />
          
          {/* Provider Routes */}
          <Route path="/providers" element={<ProviderListingPage />} />
          <Route path="/providers/:id" element={<ProviderDetailsPage />} />
          <Route path="/provider/:providerId" element={<ProviderProfilePage />} />
          <Route path="/providers/:id/book" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <BookingRedirect />
            </ProtectedRoute>
          } />

          {/* Browse Routes */}
          <Route path="/browse/food" element={<FoodBrowsePage />} />
          <Route path="/browse/events" element={<EventsBrowsePage />} />
          <Route path="/browse/hotels" element={<HotelsBrowsePage />} />
          <Route path="/browse/tours" element={<ToursBrowsePage />} />

          {/* Booking Routes */}
          <Route 
            path="/booking/:providerId" 
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookingRedirect />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/booking/create"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <CreateBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/food-order"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <FoodOrderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/event-booking"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <EventBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/hotel-booking"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <HotelBookingPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Tourist Routes */}
          <Route
            path="/tourist/dashboard"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tourist/book-service"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookServicePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tourist/profile"
            element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristProfile />
              </ProtectedRoute>
            }
          />

          {/* Tour Guide Routes */}
          <Route
            path="/tour-guide/dashboard"
            element={
              <ProtectedRoute allowedRoles={['tour_guide']}>
                <TourGuideDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tour-guide/profile"
            element={
              <ProtectedRoute allowedRoles={['tour_guide']}>
                <TourGuideProfile />
              </ProtectedRoute>
            }
          />

          {/* Food Provider Routes */}
          <Route
            path="/food-provider/dashboard"
            element={
              <ProtectedRoute allowedRoles={['food_provider']}>
                <FoodProviderDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/food-provider/profile"
            element={
              <ProtectedRoute allowedRoles={['food_provider']}>
                <FoodProviderProfile />
              </ProtectedRoute>
            }
          />

          {/* Event Manager Routes */}
          <Route
            path="/event-manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={['event_manager']}>
                <EventManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/event-manager/profile"
            element={
              <ProtectedRoute allowedRoles={['event_manager']}>
                <EventManagerProfile />
              </ProtectedRoute>
            }
          />

          {/* Hotel Manager Routes */}
          <Route
            path="/hotel-manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelManagerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hotel-manager/profile"
            element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelManagerProfile />
              </ProtectedRoute>
            }
          />

          {/* Unauthorized Route */}
          <Route path="/unauthorized" element={<div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1><p className="text-gray-600">You don't have permission to access this page.</p></div></div>} />

          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <FooterComponent />
      </Router>
    </AuthProvider>
  );
}

export default App;