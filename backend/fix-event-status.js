// Script to fix event status for booking
import mongoose from 'mongoose';
import EventModel from './src/models/EventManager/EventModel.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tourism_booking', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB connected');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
};

const fixEventStatus = async () => {
    try {
        await connectDB();

        // Find the SLIIT-Wiramaya event
        const event = await EventModel.findById('68ed75881c2e7501088e36e9');

        if (!event) {
            console.log('❌ Event not found');
            return;
        }

        console.log('📋 Current event status:');
        console.log(`   Title: ${event.title}`);
        console.log(`   Status: ${event.status}`);
        console.log(`   Is Active: ${event.is_active}`);
        console.log(`   Is Public: ${event.is_public}`);

        // Update the event to make it bookable
        event.status = 'published';
        event.is_active = true;
        await event.save();

        console.log('\n✅ Event updated successfully!');
        console.log('📋 New event status:');
        console.log(`   Title: ${event.title}`);
        console.log(`   Status: ${event.status}`);
        console.log(`   Is Active: ${event.is_active}`);
        console.log(`   Is Public: ${event.is_public}`);

        console.log('\n🎉 Event is now available for booking!');

    } catch (error) {
        console.error('❌ Error fixing event status:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
};

// Run the script
fixEventStatus();
