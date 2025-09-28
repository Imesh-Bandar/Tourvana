//database connection configuration
import mongoose from "mongoose";
import dotenv from "dotenv";
import createDatabaseIndexes from "../utils/dbIndexes.js";

dotenv.config();

//database connection function
const dbconnection = async () => {
    try {
        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL is not defined in environment variables");
        } else {
            await mongoose.connect(process.env.MONGO_URL);
            // Connection successful
            console.log("Database connected successfully");
            
            // Create indexes for optimal performance
            await createDatabaseIndexes();
        }

    } catch (error) {
        console.log("Database connection failed", error);

    }


}

export default dbconnection;