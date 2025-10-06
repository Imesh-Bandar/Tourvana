// ========================================
// IMPORTS SECTION
// ========================================

// React and routing imports
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context and authentication
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Common UI components
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import ErrorBoundary from './components/common/ErrorBoundary';

// ========================================
// PAGE IMPORTS - ORGANIZED BY CATEGORY
// ========================================

// Public pages (accessible without authentication)
import HomePage from './pages/Home/HomePage';
import HomePageNew from './pages/Home/HomePageNew';
import LandingPage from './pages/Home/LandingPage';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';
import SignInPage from './pages/Auth/SignInPage';
import SignUpPage from './pages/Auth/SignUpPage';

// Provider listing and details pages
import ProviderListingPage from './pages/Providers/ProviderListingPage';
import ProviderDetailsPage from './pages/Providers/ProviderDetailsPage';
import ProviderProfilePage from './pages/Providers/ProviderProfilePage';

// Admin dashboard
import AdminDashboard from './pages/Admin/AdminDashboard';

// User-specific dashboard pages
import TouristDashboard from './pages/Tourist/TouristDashboard';
import BookServicePage from './pages/Tourist/BookServicePage';
import UnifiedBookingDashboard from './pages/Tourist/UnifiedBookingDashboard';
import PackageDetailView from './pages/Tourist/PackageDetailView';
import ProviderDetailPage from './pages/Tourist/ProviderDetailPage';
import TourGuideDashboard from './pages/TourGuide/TourGuideDashboard';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import EventManagerDashboard from './pages/EventManager/EventManagerDashboard';
import HotelManagerDashboard from './pages/HotelManager/HotelManagerDashboard';

// Profile management pages
import TouristProfile from './pages/Profile/TouristProfile';
import TourGuideProfile from './pages/Profile/TourGuideProfile';
import FoodProviderProfile from './pages/Profile/FoodProviderProfile';
import EventManagerProfile from './pages/Profile/EventManagerProfile';
import HotelManagerProfile from './pages/Profile/HotelManagerProfile';
import UnifiedProfilePage from './pages/Profile/UnifiedProfilePage';
import ReportsPage from './pages/Profile/ReportsPage';

// Review and rating pages
import ReviewPage from './pages/Tourist/ReviewPage';

// Booking and reservation pages
import CreateBookingPage from './pages/Booking/CreateBookingPage';
import FoodOrderPage from './pages/Booking/FoodOrderPage';
import EventBookingPage from './pages/Booking/EventBookingPage';
import HotelBookingPage from './pages/Booking/HotelBookingPage';
import TourGuideBookingPage from './pages/Booking/TourGuideBookingPage';
import UnifiedBookingPage from './pages/Booking/UnifiedBookingPage';
import BookingDetailsPage from './pages/Tourist/BookingDetailsPage';
import BookingRedirect from './components/Booking/BookingRedirect';
import CreateProviderBooking from './pages/Tourist/CreateProviderBooking';

// Food service pages
import FoodPackagesPage from './pages/Food/FoodPackagesPage';
import RestaurantMenuPage from './pages/Food/RestaurantMenuPage';
import CartPage from './pages/Food/CartPage';
import PackageDetailsPage from './pages/Food/PackageDetailsPage';
import PackageBookingPage from './pages/Food/PackageBookingPage';

// Browse and discovery pages
import FoodBrowsePage from './pages/Browse/FoodBrowsePage';
import EventsBrowsePage from './pages/Browse/EventsBrowsePage';
import HotelsBrowsePage from './pages/Browse/HotelsBrowsePage';
import ToursBrowsePage from './pages/Browse/ToursBrowsePage';

// Event-specific pages
import EventDetailsPage from './pages/Events/EventDetailsPage';

/**
 * ========================================
 * MAIN APP COMPONENT
 * ========================================
 * 
 * This is the root component of the Tourvana application.
 * It sets up the routing structure, authentication context,
 * and global UI components like header, footer, and toast notifications.
 * 
 * Features:
 * - Role-based route protection
 * - Global error handling
 * - Toast notifications for user feedback
 * - Responsive navigation
 */
function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          {/* ========================================
               GLOBAL UI COMPONENTS
               ======================================== */}
          
          {/* Main navigation header */}
          <HeaderComponent />
          
          {/* Toast notification system for user feedback */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                theme: {
                  primary: 'green',
                  secondary: 'black',
                },
              },
              error: {
                duration: 5000,
              },
            }}
          />
          
          {/* ========================================
               ROUTE DEFINITIONS
               ======================================== */}
          <Routes>
            {/* ========================================
                 PUBLIC ROUTES (No Authentication Required)
                 ======================================== */}
            
            {/* Landing and information pages */}
            <Route path="/" element={<HomePageNew />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            
            {/* Authentication pages */}
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            {/* ========================================
                 BROWSE ROUTES (Public Discovery)
                 ======================================== */}
            
            {/* Service discovery pages - accessible to all users */}
            <Route path="/browse/food" element={<FoodBrowsePage />} />
            <Route path="/browse/events" element={<EventsBrowsePage />} />
            <Route path="/browse/hotels" element={<HotelsBrowsePage />} />
            <Route path="/browse/tours" element={<ToursBrowsePage />} />

            {/* ========================================
                 PROVIDER ROUTES (Public Provider Information)
                 ======================================== */}
            
            {/* Provider listing and profile pages */}
            <Route path="/providers" element={<ProviderListingPage />} />
            <Route path="/providers/:id" element={<ProviderDetailsPage />} />
            <Route path="/provider/:providerId" element={<ProviderProfilePage />} />

            {/* ========================================
                 FOOD SERVICE ROUTES
                 ======================================== */}
            
            {/* Public food service pages */}
            <Route path="/food-packages" element={<FoodPackagesPage />} />
            <Route path="/restaurant/:providerId/menu" element={<RestaurantMenuPage />} />
            <Route path="/package/:packageId" element={<PackageDetailsPage />} />

            {/* Protected food service routes - Tourist only */}
            <Route path="/cart" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <CartPage />
              </ProtectedRoute>
            } />
            <Route path="/package-booking" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <PackageBookingPage />
              </ProtectedRoute>
            } />

            {/* ========================================
                 BOOKING ROUTES (Protected - Authentication Required)
                 ======================================== */}
            
            {/* General booking management */}
            <Route path="/bookings" element={
              <ProtectedRoute>
                <UnifiedBookingPage />
              </ProtectedRoute>
            } />
            
            {/* Booking details and management */}
            <Route path="/bookings/:type/:id" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookingDetailsPage />
              </ProtectedRoute>
            } />
            
            {/* Booking creation and redirection */}
            <Route path="/booking/:providerId" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookingRedirect />
              </ProtectedRoute>
            } />
            <Route path="/booking/create" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <CreateBookingPage />
              </ProtectedRoute>
            } />
            
            {/* Service-specific booking pages */}
            <Route path="/booking/food-order" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <FoodOrderPage />
              </ProtectedRoute>
            } />
            <Route path="/booking/event-booking" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <EventBookingPage />
              </ProtectedRoute>
            } />
            <Route path="/booking/hotel-booking" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <HotelBookingPage />
              </ProtectedRoute>
            } />
            <Route path="/booking/tour-guide" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TourGuideBookingPage />
              </ProtectedRoute>
            } />
            
            {/* Provider-specific booking creation */}
            <Route path="/booking/provider/:providerId" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <CreateProviderBooking />
              </ProtectedRoute>
            } />
            <Route path="/booking/provider" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <CreateProviderBooking />
              </ProtectedRoute>
            } />

            {/* ========================================
                 ADMIN ROUTES (Admin Only)
                 ======================================== */}
            
            {/* Admin dashboard and management */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* ========================================
                 PROFILE AND REPORTS ROUTES
                 ======================================== */}
            
            {/* Unified profile management for all user types */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['tourist', 'tour_guide', 'food_provider', 'event_manager', 'hotel_manager', 'admin']}>
                <UnifiedProfilePage />
              </ProtectedRoute>
            } />

            {/* Provider reports and analytics */}
            <Route path="/provider/reports" element={
              <ProtectedRoute allowedRoles={['tour_guide', 'food_provider', 'event_manager', 'hotel_manager']}>
                <ReportsPage />
              </ProtectedRoute>
            } />

            {/* ========================================
                 TOURIST ROUTES (Tourist Only)
                 ======================================== */}
            
            {/* Tourist dashboard and main functionality */}
            <Route path="/tourist/dashboard" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristDashboard />
              </ProtectedRoute>
            } />
            
            {/* Tourist booking management */}
            <Route path="/tourist/bookings" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <UnifiedBookingDashboard />
              </ProtectedRoute>
            } />
            
            {/* Service discovery and booking */}
            <Route path="/tourist/book-service" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookServicePage />
              </ProtectedRoute>
            } />
            
            {/* Package and provider detail views */}
            <Route path="/package/:type/:id" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <PackageDetailView />
              </ProtectedRoute>
            } />
            <Route path="/provider/:providerType/:providerId" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <ProviderDetailPage />
              </ProtectedRoute>
            } />
            
            {/* Tourist profile and reviews */}
            <Route path="/tourist/profile" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristProfile />
              </ProtectedRoute>
            } />
            <Route path="/tourist/review" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <ReviewPage />
              </ProtectedRoute>
            } />

            {/* ========================================
                 PROVIDER ROUTES (Service Providers Only)
                 ======================================== */}
            
            {/* Tour Guide Routes */}
            <Route path="/tour-guide/dashboard" element={
              <ProtectedRoute allowedRoles={['tour_guide']}>
                <TourGuideDashboard />
              </ProtectedRoute>
            } />
            <Route path="/tour-guide/profile" element={
              <ProtectedRoute allowedRoles={['tour_guide']}>
                <TourGuideProfile />
              </ProtectedRoute>
            } />

            {/* Food Provider Routes */}
            <Route path="/food-provider/dashboard" element={
              <ProtectedRoute allowedRoles={['food_provider']}>
                <FoodProviderDashboard />
              </ProtectedRoute>
            } />
            <Route path="/food-provider/profile" element={
              <ProtectedRoute allowedRoles={['food_provider']}>
                <FoodProviderProfile />
              </ProtectedRoute>
            } />

            {/* Event Manager Routes */}
            <Route path="/event-manager/dashboard" element={
              <ProtectedRoute allowedRoles={['event_manager']}>
                <EventManagerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/event-manager/profile" element={
              <ProtectedRoute allowedRoles={['event_manager']}>
                <EventManagerProfile />
              </ProtectedRoute>
            } />

            {/* Hotel Manager Routes */}
            <Route path="/hotel-manager/dashboard" element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelManagerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/hotel-manager/profile" element={
              <ProtectedRoute allowedRoles={['hotel_manager']}>
                <HotelManagerProfile />
              </ProtectedRoute>
            } />

            {/* ========================================
                 EVENT ROUTES (Public Event Details)
                 ======================================== */}
            
            {/* Event detail pages */}
            <Route path="/events/:eventId" element={<EventDetailsPage />} />

            {/* ========================================
                 ERROR ROUTES
                 ======================================== */}
            
            {/* Unauthorized access page */}
            <Route path="/unauthorized" element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
                  <p className="text-gray-600">You don't have permission to access this page.</p>
                </div>
              </div>
            } />

            {/* 404 - Page not found - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          {/* ========================================
               FOOTER COMPONENT
               ======================================== */}
          
          {/* Global footer with links and information */}
          <FooterComponent />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
 