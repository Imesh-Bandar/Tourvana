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
import eventBookingRoutes from "./src/routes/Booking/EventBooking.Routes.js";
import bookingRoutes from "./src/routes/Booking/BookingRoutes.js";
import foodManagementRoutes from "./src/routes/Food/FoodManagementRoute.js"; 
import foodOrderRoutes from "./src/routes/Food/FoodOrderRoute.js";
import foodPackageRoutes from "./src/routes/Food/FoodPackagesRoute.js";
import foodReviewRoutes from "./src/routes/Food/FoodReviewRoute.js";
import customerBookingRoutes from "./src/routes/customer/bookingRoutes.js";
import providerBookingRoutes from "./src/routes/provider/providerBookingRoutes.js";
import providerBookingRoutesV2 from "./src/routes/Booking/ProviderBookingRoutes.js";
import foodBookingRoutes from "./src/routes/Food/FoodBookingRoute.js";
import eventBookingRoutesV2 from "./src/routes/EventManager/EventBookingRoutes.js";
import hotelBookingRoutes from "./src/routes/Hotel_Manager/HotelBookingRoutes.js";
import tourGuideBookingRoutes from "./src/routes/TourGuide/TourGuideBookingRoutes.js";

// Load environment variables
dotenv.config();
const app = express();


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Add cookie parser middleware

// Serve static files for uploads
app.use('/uploads', express.static('uploads'));

// Security middleware
app.use(helmet());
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
app.use('/api/v1/admin/users', userManagementRoutes);
app.use("/api/rooms", roomRoutes); // hotel-room booking rou
app.use("/api/packages", packageRoutes);
app.use('/api/v1/Event-Manager', eventRoutes);
app.use('/api/v1/event-bookings', eventBookingRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/food-provider/menu', foodManagementRoutes);
app.use('/api/v1/food-provider/orders', foodOrderRoutes);
app.use('/api/v1/food-provider/packages', foodPackageRoutes);
app.use('/api/v1/food-provider/reviews', foodReviewRoutes);
app.use('/api/v1/customer/bookings', customerBookingRoutes);
app.use('/api/v1/provider/bookings', providerBookingRoutes);
app.use('/api/v1/provider-bookings', providerBookingRoutesV2);
app.use('/api/v1/food/bookings', foodBookingRoutes);
app.use('/api/v1/events/bookings', eventBookingRoutesV2);
app.use('/api/v1/hotels/bookings', hotelBookingRoutes);
app.use('/api/v1/tours/bookings', tourGuideBookingRoutes);


// Root route
app.get("/", (req, res) => {
  res.send("Welcome to the Tourvana backend API!");
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

const PORT = process.env.PORT || 8085;

app.listen(PORT, async () => {
  //database connection
  await dbconnection();
  console.log(`Tourvana backend server is running at http://localhost:${PORT}`);
});
