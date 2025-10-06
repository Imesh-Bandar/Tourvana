import express from "express";
import dbconnection from "./src/config/DBConnection.js";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/Auth/UserRoute.js";
import userManagementRoutes from "./src/routes/User/UserManagementRoute.js";
import profileRoutes from "./src/routes/profile/profileRoutes.js";
import adminRoutes from "./src/routes/admin/adminRoutes.js";
import searchRoutes from "./src/routes/search/searchRoutes.js";
import roomRoutes from "../backend/src/routes/Hotel_Manager/hotel_roomsRoute.js"
import packageRoutes from "../backend/src/routes/Hotel_Manager/room_packageRoute.js";
import eventRoutes from "./src/routes/EventManager/EventRoutes.js";
import eventBookingRoutes from './src/routes/EventManager/eventBookingRoutes.js';
import ticketRoutes from "./src/routes/EventManager/TicketRoutes.js";
import bookingRoutes from "./src/routes/Booking/BookingRoutes.js";
import foodManagementRoutes from "./src/routes/Food/FoodManagementRoute.js";
import foodOrderRoutes from "./src/routes/Food/FoodOrderRoute.js";
import foodPackageRoutes from "./src/routes/Food/FoodPackagesRoute.js";
import foodReviewRoutes from "./src/routes/Food/FoodReviewRoute.js";
import customerBookingRoutes from "./src/routes/customer/bookingRoutes.js";
import providerBookingRoutes from "./src/routes/provider/providerBookingRoutes.js";
import providerReportRoutes from "./src/routes/provider/reportRoutes.js";
import galleryRoutes from "./src/routes/provider/galleryRoutes.js";
import reportRoutes from "./src/routes/reports/reportRoutes.js";
import providerBookingRoutesV2 from "./src/routes/Booking/ProviderBookingRoutes.js";
import foodBookingRoutes from "./src/routes/Food/FoodBookingRoute.js";
//import eventBookingRoutesV2 from "./src/routes/EventManager/EventBookingRoutes.js";
import hotelBookingRoutes from "./src/routes/Hotel_Manager/HotelBookingRoutes.js";
import tourGuideBookingRoutes from "./src/routes/TourGuide/TourGuideBookingRoutes.js";
import tripPackageRoutes from "./src/routes/TourGuide/TripPackageRoutes.js";
import foodMenuBookingRoutes from "./src/routes/Booking/FoodMenuBookingRoutes.js";
import foodPackageBookingRoutes from "./src/routes/Booking/FoodPackageBookingRoutes.js";
import eventTicketBookingRoutes from "./src/routes/Booking/EventTicketBookingRoutes.js";
import unifiedBookingRoutes from "./src/routes/Booking/UnifiedBookingRoutes.js";
import bookingActionRoutes from "./src/routes/Booking/BookingActionRoutes.js";
import bookingRouterRoutes from "./src/routes/Booking/BookingRouterRoutes.js";
import tourGuideReportRoutes from "./src/routes/TourGuide/TourGuideReportRoutes.js";
import eventManagerReportRoutes from "./src/routes/EventManager/EventManagerReportRoutes.js";
import foodProviderReportRoutes from "./src/routes/Food/FoodProviderReportRoutes.js";
import hotelManagerReportRoutes from './src/routes/Hotel_Manager/HotelManagerReportRoutes.js';
import publicEventRoutes from "./src/routes/Public/EventRoutes.js";
import publicFoodRoutes from "./src/routes/Public/FoodRoutes.js";
import publicHotelRoutes from "./src/routes/Public/HotelRoutes.js";
import cartRoutes from "./src/routes/Cart/cartRoutes.js";
import uploadRoutes from "./src/routes/upload/uploadRoutes.js";
import contactRoutes from "./src/routes/contact/contactRoutes.js";

// Error handling middleware
import { globalErrorHandler } from "./src/middleware/errorHandler.js";
// Load environment variables
dotenv.config();
const app = express();


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Add cookie parser middleware

// Serve static files for uploads - fix CORS issues for static files
app.use('/uploads', express.static('uploads', {
  setHeaders: (res, path, stat) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  }
}));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true // Important for cookies to work with CORS
}));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60, // 10 requests per IP
  message: 'Too many requests from this IP, please try again later.'
});

// Apply rate limiting to auth routes
app.use('/api/v1/auth/', authLimiter);

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/admin', adminRoutes);

// Food Provider Routes
app.use('/api/v1/food-provider/menu', foodManagementRoutes);
app.use('/api/v1/food-provider/orders', foodOrderRoutes);
app.use('/api/v1/food-provider/packages', foodPackageRoutes);
app.use('/api/v1/food-provider/reviews', foodReviewRoutes);
app.use('/api/v1/events', eventRoutes);  // Add event routes
app.use('/api/v1/event-manager/tickets', ticketRoutes);  // Event Manager tickets
app.use('/api/v1/bookings', bookingRoutes);
//app.use('/api/v1/food-provider/menu', foodManagementRoutes);
app.use('/api/v1/tours', tourGuideBookingRoutes);
app.use('/api/v1/trip-packages', tripPackageRoutes);
//app.use('/api/v1/tour-guide', tripPackageRoutes); // Alias for consistency

// Hotel Manager Routes
app.use('/api/v1/hotel-manager/rooms', roomRoutes);
app.use('/api/v1/packages', packageRoutes);
app.use('/api/v1/hotels', hotelBookingRoutes);

// Booking Routes (Generic)
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/provider-bookings', providerBookingRoutesV2);
app.use('/api/v1/food', foodBookingRoutes);

// Customer Routes
app.use('/api/v1/customer/bookings', customerBookingRoutes);

// Provider Routes
app.use('/api/v1/provider/bookings', providerBookingRoutes);
app.use('/api/v1/provider/reports', providerReportRoutes);
app.use('/api/v1/provider', galleryRoutes);

// Cart Routes
app.use('/api/v1/cart', cartRoutes);

// Upload Routes
app.use('/api/v1/upload', uploadRoutes);

// Contact Routes
app.use('/api/v1/contact', contactRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err : undefined
  });
});

// Report routes for different roles
app.use('/api/v1/tour-guide/reports', tourGuideReportRoutes);
app.use('/api/v1/event-manager/reports', eventManagerReportRoutes);
app.use('/api/v1/food-provider/reports', foodProviderReportRoutes);
app.use('/api/v1/hotel-manager/reports', hotelManagerReportRoutes);

// Specific booking routes for different services
app.use('/api/v1/food-bookings', foodBookingRoutes);
app.use('/api/v1/hotel-bookings', hotelBookingRoutes);
app.use('/api/v1/event-bookings', eventBookingRoutes);
//trip packages
app.use('/api/v1/trip-packages', tripPackageRoutes);
//tour guide bookings
app.use('/api/v1/tours', tourGuideBookingRoutes);

// New booking routes for specific booking types
app.use('/api/v1/food-menu-bookings', foodMenuBookingRoutes);
app.use('/api/v1/food-package-bookings', foodPackageBookingRoutes);
app.use('/api/v1/event-ticket-bookings', eventTicketBookingRoutes);
app.use('/api/v1/unified-bookings', unifiedBookingRoutes);
app.use('/api/v1/booking-actions', bookingActionRoutes);
app.use('/api/v1/booking-router', bookingRouterRoutes);

// Public API routes (no authentication required)
app.use('/api/v1/public/events', publicEventRoutes);
app.use('/api/v1/public/food', publicFoodRoutes);
app.use('/api/v1/public/hotels', publicHotelRoutes);

// Public routes
import hotelRoutes from './src/routes/Public/HotelRoutes.js';
import foodRoutes from './src/routes/Public/FoodRoutes.js';
//import eventRoutes from './src/routes/Public/EventRoutes.js';

// Register public routes
app.use('/api/v1/public/hotels', hotelRoutes);
app.use('/api/v1/public/food', foodRoutes);
app.use('/api/v1/public/events', eventRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Welcome to the Tourvana backend API!");
});

// Handle 404
app.use((req, res, next) => {
  const error = new Error(`API endpoint not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global error handling middleware
app.use(globalErrorHandler);

const PORT = process.env.PORT || 8085;

app.listen(PORT, async () => {
  //database connection
  await dbconnection();
  console.log(`Tourvana backend server is running at http://localhost:${PORT}`);
});


