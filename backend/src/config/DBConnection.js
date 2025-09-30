//database connection configuration
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

//database connection function
const dbconnection = async () => {
    try {
        if (!process.env.MONGO_URL) {
            throw new Error("MONGO_URL is not defined in environment variables");
        } else {
            await mongoose.connect(process.env.MONGO_URL, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            // Connection successful
            console.log("Database connected successfully");
            return mongoose.connection;
        }

    } catch (error) {
        console.error("Database connection failed", error);
        throw error; // rethrow so caller can handle
    }
};

export default dbconnection;