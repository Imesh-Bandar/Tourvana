//database connection configuration
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

//database connection function
const dbconnection = async () => {
    try {
        // Use environment variable or fallback to MongoDB Atlas
        const mongoUrl = process.env.MONGO_URL || 'mongodb+srv://demo:demo123@cluster0.mongodb.net/tourvana?retryWrites=true&w=majority';

        console.log(`Connecting to MongoDB: ${mongoUrl}`);
        await mongoose.connect(mongoUrl);

        // Connection successful
        console.log("Database connected successfully");

        // Handle connection events
        mongoose.connection.on('error', (err) => {
            console.error('MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('MongoDB disconnected');
        });

    } catch (error) {
        console.log("Database connection failed", error);
        console.log("Please make sure MongoDB is running locally or set MONGO_URL environment variable");
    }
}

export default dbconnection;