import express from "express";
import dbconnection from "./src/config/DBConnection.js";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import authRoutes from "./src/routes/Auth/UserRoute.js";
import userManagementRoutes from "./src/routes/User/UserManagementRoute.js";
import bookingRoutes from "./src/routes/Tour_guid/Booking/BookingRoutes.js";


dotenv.config();
const app = express();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); 


app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true 
}));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 60, 
  message: 'Too many requests from this IP, please try again later.'
});


app.use('/api/v1/auth/', authLimiter);


app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin/users', userManagementRoutes);
app.use("/api/v1/bookings", bookingRoutes);


app.get("/", (req, res) => {
  res.send("Welcome to the Tourvana backend API!");
});


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

const PORT = process.env.PORT || 8085;

app.listen(PORT, async () => {
  
  await dbconnection();
  console.log(`Tourvana backend server is running at http://localhost:${PORT}`);
});
