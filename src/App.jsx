import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { PrivateRoute } from './components/PrivateRoute';
import { Navbar } from './components/layout/Navbar';

// Auth pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ProfilePage } from './pages/auth/ProfilePage';

// Public pages
import { HomePage } from './pages/HomePage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { VerificationPendingPage } from './pages/VerificationPendingPage';
import { VerificationRejectedPage } from './pages/VerificationRejectedPage';

// Admin pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

// Event Manager pages
import { EventManagerDashboard } from './pages/event-manager/EventManagerDashboard';
import { EventListPage } from './pages/event-manager/EventListPage';
import { EventFormPage } from './pages/event-manager/EventFormPage';
import { EventBookingsPage } from './pages/event-manager/EventBookingsPage';

// Hotel Manager pages
import { HotelManagerDashboard } from './pages/hotel-manager/HotelManagerDashboard';
import { RoomListPage } from './pages/hotel-manager/RoomListPage';
import { RoomFormPage } from './pages/hotel-manager/RoomFormPage';
import { PackageListPage } from './pages/hotel-manager/PackageListPage';
import { HotelBookingsPage } from './pages/hotel-manager/HotelBookingsPage';

// Customer pages
import { SearchPage } from './pages/customer/SearchPage';
import { ProviderDetailsPage } from './pages/customer/ProviderDetailsPage';
import { BookingHistoryPage } from './pages/customer/BookingHistoryPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/verification-pending" element={<VerificationPendingPage />} />
          <Route path="/verification-rejected" element={<VerificationRejectedPage />} />

          {/* Protected routes */}
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminUsersPage />
              </PrivateRoute>
            }
          />

          {/* Event Manager routes */}
          <Route
            path="/event-manager"
            element={
              <PrivateRoute requiredRole="event_manager">
                <EventManagerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/event-manager/events"
            element={
              <PrivateRoute requiredRole="event_manager">
                <EventListPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/event-manager/events/new"
            element={
              <PrivateRoute requiredRole="event_manager">
                <EventFormPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/event-manager/events/:id/edit"
            element={
              <PrivateRoute requiredRole="event_manager">
                <EventFormPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/event-manager/events/:id/bookings"
            element={
              <PrivateRoute requiredRole="event_manager">
                <EventBookingsPage />
              </PrivateRoute>
            }
          />

          {/* Hotel Manager routes */}
          <Route
            path="/hotel-manager"
            element={
              <PrivateRoute requiredRole="hotel_manager">
                <HotelManagerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/hotel-manager/rooms"
            element={
              <PrivateRoute requiredRole="hotel_manager">
                <RoomListPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/hotel-manager/rooms/new"
            element={
              <PrivateRoute requiredRole="hotel_manager">
                <RoomFormPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/hotel-manager/rooms/:id/edit"
            element={
              <PrivateRoute requiredRole="hotel_manager">
                <RoomFormPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/hotel-manager/packages"
            element={
              <PrivateRoute requiredRole="hotel_manager">
                <PackageListPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/hotel-manager/bookings"
            element={
              <PrivateRoute requiredRole="hotel_manager">
                <HotelBookingsPage />
              </PrivateRoute>
            }
          />

          {/* Customer routes */}
          <Route
            path="/search"
            element={
              <PrivateRoute>
                <SearchPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/provider/:id"
            element={
              <PrivateRoute>
                <ProviderDetailsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <PrivateRoute>
                <BookingHistoryPage />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;