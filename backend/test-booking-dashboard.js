import express from 'express';
import dbconnection from './src/config/DBConnection.js';
import dotenv from 'dotenv';
import cors from 'cors';

// Import the routes we want to test
import unifiedBookingRoutes from './src/routes/Booking/UnifiedBookingRoutes.js';
import bookingActionRoutes from './src/routes/Booking/BookingActionRoutes.js';
import foodMenuBookingRoutes from './src/routes/Booking/FoodMenuBookingRoutes.js';
import foodPackageBookingRoutes from './src/routes/Booking/FoodPackageBookingRoutes.js';
import eventTicketBookingRoutes from './src/routes/Booking/EventTicketBookingRoutes.js';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Test routes
app.use('/api/v1/unified-bookings', unifiedBookingRoutes);
app.use('/api/v1/booking-actions', bookingActionRoutes);
app.use('/api/v1/food-menu-bookings', foodMenuBookingRoutes);
app.use('/api/v1/food-package-bookings', foodPackageBookingRoutes);
app.use('/api/v1/event-ticket-bookings', eventTicketBookingRoutes);

// Test endpoint
app.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Booking dashboard API test server is running!',
    endpoints: {
      'Tourist Dashboard': 'GET /api/v1/unified-bookings/tourist/dashboard',
      'Provider Dashboard': 'GET /api/v1/unified-bookings/provider/dashboard',
      'Tourist All Bookings': 'GET /api/v1/unified-bookings/tourist/all',
      'Provider All Bookings': 'GET /api/v1/unified-bookings/provider/all',
      'Booking Actions': 'PUT /api/v1/booking-actions/:bookingType/:bookingId/:action',
      'Update Status': 'PUT /api/v1/booking-actions/:bookingType/:bookingId/status'
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 8086;

app.listen(PORT, async () => {
  try {
    await dbconnection();
    console.log(`✅ Booking Dashboard API test server running on http://localhost:${PORT}`);
    console.log(`🔗 Test endpoint: http://localhost:${PORT}/test`);
    console.log('\n📋 Available API Endpoints:');
    console.log('- GET /api/v1/unified-bookings/tourist/dashboard');
    console.log('- GET /api/v1/unified-bookings/provider/dashboard');
    console.log('- GET /api/v1/unified-bookings/tourist/all');
    console.log('- GET /api/v1/unified-bookings/provider/all');
    console.log('- PUT /api/v1/booking-actions/:bookingType/:bookingId/:action');
    console.log('- PUT /api/v1/booking-actions/:bookingType/:bookingId/status');
    console.log('\n🎯 All booking collections are ready:');
    console.log('- TourGuideBooking (touriguidebooking)');
    console.log('- FoodMenuBooking (foodmenubooking)');
    console.log('- FoodPackageBooking (foodpackagesbooking)');
    console.log('- EventTicketBooking (eventticketbooking)');
  } catch (error) {
    console.error('❌ Failed to start server:', error);
  }
});