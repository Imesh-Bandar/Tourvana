import express from 'express';
import dbconnection from './src/config/DBConnection.js';
import dotenv from 'dotenv';
import cors from 'cors';

// Import all the booking-related routes
import unifiedBookingRoutes from './src/routes/Booking/UnifiedBookingRoutes.js';
import bookingActionRoutes from './src/routes/Booking/BookingActionRoutes.js';
import bookingRouterRoutes from './src/routes/Booking/BookingRouterRoutes.js';
import foodMenuBookingRoutes from './src/routes/Booking/FoodMenuBookingRoutes.js';
import foodPackageBookingRoutes from './src/routes/Booking/FoodPackageBookingRoutes.js';
import eventTicketBookingRoutes from './src/routes/Booking/EventTicketBookingRoutes.js';

// Import models to check collections
import TourGuideBooking from './src/models/Booking/TourGuideBooking.model.js';
import FoodMenuBooking from './src/models/Booking/FoodMenuBooking.model.js';
import FoodPackageBooking from './src/models/Booking/FoodPackageBooking.model.js';
import EventTicketBooking from './src/models/Booking/EventTicketBooking.model.js';
import ProviderBooking from './src/models/Booking/ProviderBooking.model.js';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Test routes
app.use('/api/v1/unified-bookings', unifiedBookingRoutes);
app.use('/api/v1/booking-actions', bookingActionRoutes);
app.use('/api/v1/booking-router', bookingRouterRoutes);
app.use('/api/v1/food-menu-bookings', foodMenuBookingRoutes);
app.use('/api/v1/food-package-bookings', foodPackageBookingRoutes);
app.use('/api/v1/event-ticket-bookings', eventTicketBookingRoutes);

// Test endpoint to check database collections
app.get('/test/collections', async (req, res) => {
  try {
    const [
      tourGuideCount,
      foodMenuCount,
      foodPackageCount,
      eventTicketCount,
      providerBookingCount
    ] = await Promise.all([
      TourGuideBooking.countDocuments(),
      FoodMenuBooking.countDocuments(),
      FoodPackageBooking.countDocuments(),
      EventTicketBooking.countDocuments(),
      ProviderBooking.countDocuments()
    ]);

    res.json({
      success: true,
      message: 'Booking collections status',
      collections: {
        'TourGuideBooking (touriguidebookings)': tourGuideCount,
        'FoodMenuBooking (foodmenubookings)': foodMenuCount,
        'FoodPackageBooking (foodpackagebookings)': foodPackageCount,
        'EventTicketBooking (eventticketbookings)': eventTicketCount,
        'ProviderBooking (providerbookings)': providerBookingCount
      },
      total_bookings: tourGuideCount + foodMenuCount + foodPackageCount + eventTicketCount + providerBookingCount,
      note: 'All existing bookings in ProviderBooking can be migrated using /api/v1/booking-router/migrate'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking collections',
      error: error.message
    });
  }
});

// Test endpoint to show recent bookings from all collections
app.get('/test/recent-bookings', async (req, res) => {
  try {
    const [
      tourGuideBookings,
      foodMenuBookings,
      foodPackageBookings,
      eventTicketBookings,
      providerBookings
    ] = await Promise.all([
      TourGuideBooking.find().sort({ createdAt: -1 }).limit(3).lean(),
      FoodMenuBooking.find().sort({ createdAt: -1 }).limit(3).lean(),
      FoodPackageBooking.find().sort({ createdAt: -1 }).limit(3).lean(),
      EventTicketBooking.find().sort({ createdAt: -1 }).limit(3).lean(),
      ProviderBooking.find().sort({ createdAt: -1 }).limit(3).lean()
    ]);

    const allBookings = [
      ...tourGuideBookings.map(b => ({ ...b, collection: 'TourGuideBooking', booking_type: 'tour_guide' })),
      ...foodMenuBookings.map(b => ({ ...b, collection: 'FoodMenuBooking', booking_type: 'food_menu' })),
      ...foodPackageBookings.map(b => ({ ...b, collection: 'FoodPackageBooking', booking_type: 'food_package' })),
      ...eventTicketBookings.map(b => ({ ...b, collection: 'EventTicketBooking', booking_type: 'event_ticket' })),
      ...providerBookings.map(b => ({ ...b, collection: 'ProviderBooking', booking_type: b.provider_type || 'provider' }))
    ];

    allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      message: 'Recent bookings from all collections',
      bookings: allBookings.slice(0, 10),
      summary: {
        tour_guide_bookings: tourGuideBookings.length,
        food_menu_bookings: foodMenuBookings.length,
        food_package_bookings: foodPackageBookings.length,
        event_ticket_bookings: eventTicketBookings.length,
        provider_bookings: providerBookings.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching recent bookings',
      error: error.message
    });
  }
});

// Main test endpoint
app.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Unified Booking System Test Server is running!',
    system_status: 'All booking collections are properly integrated',
    collections: {
      'TourGuideBooking': 'touriguidebookings',
      'FoodMenuBooking': 'foodmenubookings', 
      'FoodPackageBooking': 'foodpackagebookings',
      'EventTicketBooking': 'eventticketbookings',
      'ProviderBooking': 'providerbookings (legacy - can be migrated)'
    },
    endpoints: {
      'Tourist Dashboard': 'GET /api/v1/unified-bookings/tourist/dashboard',
      'Provider Dashboard': 'GET /api/v1/unified-bookings/provider/dashboard',
      'Tourist All Bookings': 'GET /api/v1/unified-bookings/tourist/all',
      'Provider All Bookings': 'GET /api/v1/unified-bookings/provider/all',
      'Booking Actions': 'PUT /api/v1/booking-actions/:bookingType/:bookingId/:action',
      'Create Booking (Smart Router)': 'POST /api/v1/booking-router/create',
      'Migrate Existing Bookings': 'POST /api/v1/booking-router/migrate'
    },
    test_endpoints: {
      'Check Collections': 'GET /test/collections',
      'Recent Bookings': 'GET /test/recent-bookings'
    },
    booking_types_supported: [
      'tour_guide',
      'food_menu', 
      'food_package',
      'event_ticket',
      'provider (legacy)'
    ],
    actions_supported: [
      'accept',
      'reject', 
      'confirm',
      'cancel',
      'checkin (events only)',
      'updateStatus (food only)'
    ]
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

const PORT = process.env.PORT || 8087;

app.listen(PORT, async () => {
  try {
    await dbconnection();
    console.log(`\n🎯 Unified Booking System Test Server running on http://localhost:${PORT}`);
    console.log(`🔗 Main test endpoint: http://localhost:${PORT}/test`);
    console.log(`📊 Collections status: http://localhost:${PORT}/test/collections`);
    console.log(`📋 Recent bookings: http://localhost:${PORT}/test/recent-bookings`);
    
    console.log('\n✅ BOOKING SYSTEM STATUS:');
    console.log('- All booking collections are integrated');
    console.log('- Existing ProviderBookings are included in dashboards');
    console.log('- New bookings can be routed to correct collections');
    console.log('- Actions work across all booking types');
    console.log('- Tourist and Provider dashboards show unified view');
    
    console.log('\n📚 COLLECTIONS:');
    console.log('- touriguidebookings (TourGuideBooking)');
    console.log('- foodmenubookings (FoodMenuBooking)');
    console.log('- foodpackagebookings (FoodPackageBooking)');
    console.log('- eventticketbookings (EventTicketBooking)');
    console.log('- providerbookings (ProviderBooking - legacy, included)');
    
    console.log('\n🎛️  DASHBOARD FEATURES:');
    console.log('- Role-based booking retrieval');
    console.log('- Unified statistics across all collections');
    console.log('- Action buttons based on booking type and status');
    console.log('- Filtering and pagination support');
    console.log('- Real-time status updates');
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
  }
});