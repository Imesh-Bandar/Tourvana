import express from "express";
import dbconnection from "./src/config/DBConnection.js";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import authRoutes from "./src/routes/Auth/UserRoute.js";
import userManagementRoutes from "./src/routes/User/UserManagementRoute.js";
import roomRoutes from "../backend/src/routes/Hotel_Manager/hotel_roomsRoute.js"
import packageRoutes from "../backend/src/routes/Hotel_Manager/room_packageRoute.js";
import eventRoutes from "./src/routes/EventManager/EventRoutes.js";
import bookingRoutes from "./src/routes/Booking/EventBooking.Routes.js";
import foodManagementRoutes from "./src/routes/Food/FoodManagementRoute.js"; 
import foodOrderRoutes from "./src/routes/Food/FoodOrderRoute.js";
import foodPackageRoutes from "./src/routes/Food/FoodPackagesRoute.js";
import foodReviewRoutes from "./src/routes/Food/FoodReviewRoute.js";

// Load environment variables
dotenv.config();
const app = express();


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Add cookie parser middleware

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: false,
}));

// CORS configuration - Allow frontend URL
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);
    
    // List of allowed origins
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000'
    ];
    
    // Check if the origin is in the allowed list
    if (allowedOrigins.includes(origin) || process.env.CORS_ORIGIN === '*') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true, // Important for cookies to work with CORS
  preflightContinue: false,
  optionsSuccessStatus: 204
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
app.use('/api/v1/admin/users', userManagementRoutes);
app.use("/api/rooms", roomRoutes); // hotel-room booking rou
app.use("/api/packages", packageRoutes);
app.use('/api/v1/Event-Manager', eventRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/food-provider/menu', foodManagementRoutes);
app.use('/api/v1/food-provider/orders', foodOrderRoutes);
app.use('/api/v1/food-provider/packages', foodPackageRoutes);
app.use('/api/v1/food-provider/reviews', foodReviewRoutes);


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
