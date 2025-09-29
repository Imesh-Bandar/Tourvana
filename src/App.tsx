import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';

// Auth Pages
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import ForgotPassword from '@/pages/auth/ForgotPassword';

// General Pages
import Home from '@/pages/Home';
import Profile from '@/pages/Profile';
import Unauthorized from '@/pages/Unauthorized';

// Admin Pages
import AdminDashboard from '@/pages/admin/Dashboard';
import AdminUsers from '@/pages/admin/Users';

// Event Manager Pages
import EventsList from '@/pages/events/EventsList';
import CreateEvent from '@/pages/events/CreateEvent';
import EditEvent from '@/pages/events/EditEvent';
import EventBookings from '@/pages/events/EventBookings';

// Hotel Manager Pages
import RoomsList from '@/pages/rooms/RoomsList';
import CreateRoom from '@/pages/rooms/CreateRoom';
import EditRoom from '@/pages/rooms/EditRoom';
import PackagesList from '@/pages/packages/PackagesList';
import RoomBookings from '@/pages/rooms/RoomBookings';

// Customer Pages
import Search from '@/pages/Search';
import MyBookings from '@/pages/MyBookings';
import ProviderDetails from '@/pages/ProviderDetails';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Protected Routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminUsers />
                </ProtectedRoute>
              }
            />

            {/* Event Manager Routes */}
            <Route
              path="/events"
              element={
                <ProtectedRoute requiredRole="event_manager">
                  <EventsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events/create"
              element={
                <ProtectedRoute requiredRole="event_manager">
                  <CreateEvent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events/:id/edit"
              element={
                <ProtectedRoute requiredRole="event_manager">
                  <EditEvent />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute requiredRole="event_manager">
                  <EventBookings />
                </ProtectedRoute>
              }
            />

            {/* Hotel Manager Routes */}
            <Route
              path="/rooms"
              element={
                <ProtectedRoute requiredRole="hotel_manager">
                  <RoomsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rooms/create"
              element={
                <ProtectedRoute requiredRole="hotel_manager">
                  <CreateRoom />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rooms/:id/edit"
              element={
                <ProtectedRoute requiredRole="hotel_manager">
                  <EditRoom />
                </ProtectedRoute>
              }
            />
            <Route
              path="/packages"
              element={
                <ProtectedRoute requiredRole="hotel_manager">
                  <PackagesList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/room-bookings"
              element={
                <ProtectedRoute requiredRole="hotel_manager">
                  <RoomBookings />
                </ProtectedRoute>
              }
            />

            {/* Customer Routes */}
            <Route
              path="/search"
              element={
                <ProtectedRoute requireAuth={false}>
                  <Search />
                </ProtectedRoute>
              }
            />
            <Route
              path="/provider/:id"
              element={
                <ProtectedRoute requireAuth={false}>
                  <ProviderDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute requiredRole={['customer', 'event_manager', 'hotel_manager']}>
                  <MyBookings />
                </ProtectedRoute>
              }
            />

            {/* Catch all route */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;