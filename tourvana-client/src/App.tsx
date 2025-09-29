import { Toaster } from 'react-hot-toast';
import { Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import PrivateRoute from './auth/PrivateRoute';
import HomePage from './pages/Home/HomePage';
import LoginPage from './pages/Auth/LoginPage';
import SignupPage from './pages/Auth/SignupPage';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/Auth/ResetPasswordPage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import EventsDashboard from './pages/EventManager/EventsDashboard';
import HotelLayout from './pages/HotelManager/HotelLayout';
import HotelDashboard from './pages/HotelManager/HotelDashboard';
import HotelBookingsPage from './pages/HotelManager/HotelBookingsPage';
import HotelPackagesPage from './pages/HotelManager/HotelPackagesPage';
import HotelReportsPage from './pages/HotelManager/HotelReportsPage';
import SearchPage from './pages/Search/SearchPage';
import ProviderDetailsPage from './pages/Search/ProviderDetailsPage';
import BookingHistoryPage from './pages/Booking/BookingHistoryPage';
import ProfileEditPage from './pages/Profile/ProfileEditPage';
import Navbar from './components/common/Navbar';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/events"
            element={
              <PrivateRoute allowedRoles={["event_manager"]}>
                <EventsDashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/hotel"
            element={
              <PrivateRoute allowedRoles={["hotel_manager"]}>
                <HotelLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<HotelDashboard />} />
            <Route path="rooms" element={<HotelDashboard />} />
            <Route path="bookings" element={<HotelBookingsPage />} />
            <Route path="packages" element={<HotelPackagesPage />} />
            <Route path="reports" element={<HotelReportsPage />} />
          </Route>

          <Route path="/search" element={<SearchPage />} />
          <Route path="/provider/:id" element={<ProviderDetailsPage />} />

          <Route
            path="/bookings"
            element={
              <PrivateRoute>
                <BookingHistoryPage />
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfileEditPage />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-right" />
      </div>
    </AuthProvider>
  );
}

