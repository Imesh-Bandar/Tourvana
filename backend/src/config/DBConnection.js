//database connection configuration
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

//database connection function
const dbconnection = async () => {
    try {
        const mongoUrl = process.env.MONGO_URL || process.env.MONGODB_URI;
        if (!mongoUrl) {
            throw new Error("MONGO_URL or MONGODB_URI is not defined in environment variables");
        } else {
            await mongoose.connect(mongoUrl);
            // Connection successful
            console.log("Database connected successfully");
        }

    } catch (error) {
        console.log("Database connection failed", error);

    }


}

export default dbconnection;