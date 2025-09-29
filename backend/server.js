import express from "express";
import dbconnection from "./src/config/DBConnection.js";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from "./src/routes/Auth/authRoutes.js";
import adminRoutes from "./src/routes/Admin/adminRoutes.js";
import touristRoutes from "./src/routes/Tourist/touristRoutes.js";
import userManagementRoutes from "./src/routes/User/UserManagementRoute.js";
import roomRoutes from "../backend/src/routes/Hotel_Manager/hotel_roomsRoute.js"
import packageRoutes from "../backend/src/routes/Hotel_Manager/room_packageRoute.js";
import eventRoutes from "./src/routes/EventManager/EventRoutes.js";
import bookingRoutes from "./src/routes/Booking/EventBooking.Routes.js";
import foodManagementRoutes from "./src/routes/Food/FoodManagementRoute.js"; 
import foodOrderRoutes from "./src/routes/Food/FoodOrderRoute.js";
import foodPackageRoutes from "./src/routes/Food/FoodPackagesRoute.js";
import foodReviewRoutes from "./src/routes/Food/FoodReviewRoute.js";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();
const app = express();


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Add cookie parser middleware

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, postman, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000'
    ];
    
    // Add environment CORS_ORIGIN if provided
    if (process.env.CORS_ORIGIN) {
      allowedOrigins.push(process.env.CORS_ORIGIN);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true, // Important for cookies to work with CORS
  optionsSuccessStatus: 200 // For legacy browser support
};

app.use(cors(corsOptions));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60, // 10 requests per IP
  message: 'Too many requests from this IP, please try again later.'
});

// Apply rate limiting to auth routes
app.use('/api/v1/auth/', authLimiter);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin/users', adminRoutes);
app.use('/api/v1/tourist', touristRoutes);
app.use('/api/v1/users', userManagementRoutes); // Legacy user management routes
app.use("/api/rooms", roomRoutes); // hotel-room booking routes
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