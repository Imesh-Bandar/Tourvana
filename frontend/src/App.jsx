// React library - main framework for building UI components
import React from 'react';

// Router components - handle navigation between different pages
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Toast notifications - shows pop-up messages to users
import { Toaster } from 'react-hot-toast';

// Authentication context - manages user login/logout state across the app
import { AuthProvider } from './context/AuthContext';

// Protected route - prevents unauthorized users from accessing certain pages
import ProtectedRoute from './components/ProtectedRoute';

// Common layout components - header and footer shown on all pages
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';

// Error boundary - catches and handles errors gracefully
import ErrorBoundary from './components/common/ErrorBoundary';

// ============================================
// PAGE IMPORTS - All the different screens in the app
// ============================================

// Home/Landing Pages - first pages users see
import HomePage from './pages/Home/HomePage';
import HomePageNew from './pages/Home/HomePageNew';
import LandingPage from './pages/Home/LandingPage';
import AboutPage from './pages/About/AboutPage';
import ContactPage from './pages/Contact/ContactPage';
import SignInPage from './pages/Auth/SignInPage';
import SignUpPage from './pages/Auth/SignUpPage';
// Provider Pages - browse and view service providers (hotels, restaurants, etc.)
import ProviderListingPage from './pages/Providers/ProviderListingPage';
import ProviderDetailsPage from './pages/Providers/ProviderDetailsPage';
import ProviderProfilePage from './pages/Providers/ProviderProfilePage';

// Admin Pages - management dashboard for administrators
import AdminDashboard from './pages/Admin/AdminDashboard';

// Dashboard Pages - control panels for different user types
import TouristDashboard from './pages/Tourist/TouristDashboard';
import BookServicePage from './pages/Tourist/BookServicePage';
import UnifiedBookingDashboard from './pages/Tourist/UnifiedBookingDashboard';
import PackageDetailView from './pages/Tourist/PackageDetailView';
import ProviderDetailPage from './pages/Tourist/ProviderDetailPage';
import TourGuideDashboard from './pages/TourGuide/TourGuideDashboard';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import EventManagerDashboard from './pages/EventManager/EventManagerDashboard';
import HotelManagerDashboard from './pages/HotelManager/HotelManagerDashboard';

// Profile Pages - user profile management for different roles
import TouristProfile from './pages/Profile/TouristProfile';
import TourGuideProfile from './pages/Profile/TourGuideProfile';
import FoodProviderProfile from './pages/Profile/FoodProviderProfile';
import EventManagerProfile from './pages/Profile/EventManagerProfile';
import HotelManagerProfile from './pages/Profile/HotelManagerProfile';
import UnifiedProfilePage from './pages/Profile/UnifiedProfilePage';
import ReportsPage from './pages/Profile/ReportsPage';

// Review Page - allows tourists to rate and review services
import ReviewPage from './pages/Tourist/ReviewPage';

// Booking Pages - pages for creating and managing bookings
import CreateBookingPage from './pages/Booking/CreateBookingPage';
import FoodOrderPage from './pages/Booking/FoodOrderPage';
import EventBookingPage from './pages/Booking/EventBookingPage';
import HotelBookingPage from './pages/Booking/HotelBookingPage';
import TourGuideBookingPage from './pages/Booking/TourGuideBookingPage';
import UnifiedBookingPage from './pages/Booking/UnifiedBookingPage';
import BookingDetailsPage from './pages/Tourist/BookingDetailsPage';
import BookingRedirect from './components/Booking/BookingRedirect';
import CreateProviderBooking from './pages/Tourist/CreateProviderBooking';

// Food Pages - restaurant menus, food packages, and ordering
import FoodPackagesPage from './pages/Food/FoodPackagesPage';
import RestaurantMenuPage from './pages/Food/RestaurantMenuPage';
import CartPage from './pages/Food/CartPage';
import PackageDetailsPage from './pages/Food/PackageDetailsPage';
import PackageBookingPage from './pages/Food/PackageBookingPage';

// Browse Pages - explore different categories (food, events, hotels, tours)
import FoodBrowsePage from './pages/Browse/FoodBrowsePage';
import EventsBrowsePage from './pages/Browse/EventsBrowsePage';
import HotelsBrowsePage from './pages/Browse/HotelsBrowsePage';
import ToursBrowsePage from './pages/Browse/ToursBrowsePage';

// Event Pages - view event details and book tickets
import EventDetailsPage from './pages/Events/EventDetailsPage';

// Communication Pages - chat and notifications
import ChatPage from './pages/Chat/ChatPage';
import NotificationsPage from './pages/Notifications/NotificationsPage';

// Note: Some tourist components are imported above in the Dashboard Pages section

/**
 * Main App Component
 * This is the root component of the entire application.
 * It sets up:
 * - Routing (navigation between pages)
 * - Authentication (login/logout system)
 * - Common layout (header, footer)
 * - Error handling
 * - Notification system
 */
function App() {
  return (
    {/* Error Boundary - catches errors and prevents app crashes */}
    <ErrorBoundary>
      {/* Auth Provider - makes user login info available to all components */}
      <AuthProvider>
        {/* Router - handles page navigation */}
        <Router>
          {/* Header - navigation bar shown on all pages */}
          <HeaderComponent />
          
          {/* Toast Notifications - pop-up messages for success/error/info */}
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
          
          {/* Routes - defines which page to show for each URL */}
          <Routes>
            {/* ============================================ */}
            {/* PUBLIC ROUTES - accessible to everyone (no login required) */}
            {/* ============================================ */}
            <Route path="/" element={<HomePageNew />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />

            {/* Browse Routes - explore services by category (public) */}
            <Route path="/browse/food" element={<FoodBrowsePage />} />
            <Route path="/browse/events" element={<EventsBrowsePage />} />
            <Route path="/browse/hotels" element={<HotelsBrowsePage />} />
            <Route path="/browse/tours" element={<ToursBrowsePage />} />

            {/* Provider Routes - view service providers (public) */}
            <Route path="/providers" element={<ProviderListingPage />} />
            <Route path="/providers/:id" element={<ProviderDetailsPage />} />
            <Route path="/provider/:providerId" element={<ProviderProfilePage />} />

            {/* Food Routes - view menus and packages (public) */}
            <Route path="/food-packages" element={<FoodPackagesPage />} />
            <Route path="/restaurant/:providerId/menu" element={<RestaurantMenuPage />} />
            <Route path="/package/:packageId" element={<PackageDetailsPage />} />

            {/* ============================================ */}
            {/* PROTECTED FOOD ROUTES - requires login as tourist */}
            {/* ============================================ */}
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

            {/* ============================================ */}
            {/* BOOKING ROUTES - manage reservations (login required) */}
            {/* ============================================ */}
            <Route path="/bookings" element={
              <ProtectedRoute>
                <UnifiedBookingPage />
              </ProtectedRoute>
            } />
            <Route path="/bookings/:type/:id" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookingDetailsPage />
              </ProtectedRoute>
            } />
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

            {/* ============================================ */}
            {/* ADMIN ROUTES - only for administrators */}
            {/* ============================================ */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* ============================================ */}
            {/* PROFILE ROUTES - user profile management */}
            {/* ============================================ */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['tourist', 'tour_guide', 'food_provider', 'event_manager', 'hotel_manager', 'admin']}>
                <UnifiedProfilePage />
              </ProtectedRoute>
            } />

            {/* Provider Reports Route */}
            <Route path="/provider/reports" element={
              <ProtectedRoute allowedRoles={['tour_guide', 'food_provider', 'event_manager', 'hotel_manager']}>
                <ReportsPage />
              </ProtectedRoute>
            } />

            {/* ============================================ */}
            {/* TOURIST ROUTES - for customers booking services */}
            {/* ============================================ */}
            <Route path="/tourist/dashboard" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <TouristDashboard />
              </ProtectedRoute>
            } />
            <Route path="/tourist/bookings" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <UnifiedBookingDashboard />
              </ProtectedRoute>
            } />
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
            <Route path="/tourist/book-service" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <BookServicePage />
              </ProtectedRoute>
            } />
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
            <Route path="/tourist/bookings" element={
              <ProtectedRoute allowedRoles={['tourist']}>
                <UnifiedBookingDashboard />
              </ProtectedRoute>
            } />

            {/* Package and Provider Details - public viewing */}
            <Route path="/package/:type/:id" element={<PackageDetailView />} />
            <Route path="/provider/:providerType/:providerId" element={<ProviderDetailPage />} />

            {/* ============================================ */}
            {/* TOUR GUIDE ROUTES - for tour guide providers */}
            {/* ============================================ */}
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

            {/* ============================================ */}
            {/* FOOD PROVIDER ROUTES - for restaurant/food providers */}
            {/* ============================================ */}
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

            {/* ============================================ */}
            {/* EVENT MANAGER ROUTES - for event organizers */}
            {/* ============================================ */}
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

            {/* ============================================ */}
            {/* HOTEL MANAGER ROUTES - for hotel managers */}
            {/* ============================================ */}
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

            {/* Event Routes - view event details (public) */}
            <Route path="/events/:eventId" element={<EventDetailsPage />} />

            {/* ============================================ */}
            {/* COMMUNICATION ROUTES - chat and notifications */}
            {/* ============================================ */}
            <Route path="/chat" element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            } />

            {/* ============================================ */}
            {/* ERROR PAGES */}
            {/* ============================================ */}
            
            {/* 403 Unauthorized - shown when user lacks permission */}
            <Route path="/unauthorized" element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
                  <p className="text-gray-600">You don't have permission to access this page.</p>
                </div>
              </div>
            } />

            {/* 404 Not Found - redirect to home for invalid URLs */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          {/* Footer - shown at bottom of all pages */}
          <FooterComponent />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
