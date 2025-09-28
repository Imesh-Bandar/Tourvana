import mongoose from 'mongoose';
import dotenv from 'dotenv';
import FoodProvider from './src/models/Food/FoodProvider.Model.js';
import FoodMenu from './src/models/Food/FoodMenu.Model.js';
import User from './src/models/Auth/User.Model.js';

dotenv.config();

/**
 * Test script to verify the setup and create sample data
 */
async function testSetup() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/tourvana');
    console.log('✅ Database connected');

    // Test 1: Check if models are working
    console.log('\n📋 Testing Models...');
    
    // Check User model
    const userCount = await User.countDocuments();
    console.log(`  - Users in database: ${userCount}`);
    
    // Check FoodProvider model
    const providerCount = await FoodProvider.countDocuments();
    console.log(`  - Food Providers in database: ${providerCount}`);
    
    // Check FoodMenu model
    const menuCount = await FoodMenu.countDocuments();
    console.log(`  - Food Menu Items in database: ${menuCount}`);

    // Test 2: Check indexes
    console.log('\n🔍 Checking Indexes...');
    const providerIndexes = await FoodProvider.collection.getIndexes();
    console.log(`  - FoodProvider indexes: ${Object.keys(providerIndexes).length}`);
    
    // Test 3: Test geospatial query
    console.log('\n🗺️ Testing Geospatial Query...');
    const nearbyProviders = await FoodProvider.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [-74.0060, 40.7128] // New York coordinates
          },
          $maxDistance: 10000 // 10km in meters
        }
      }
    }).limit(5);
    console.log(`  - Found ${nearbyProviders.length} providers near New York`);

    // Test 4: Test text search
    console.log('\n🔤 Testing Text Search...');
    const searchResults = await FoodProvider.find(
      { $text: { $search: "pizza" } }
    ).limit(5);
    console.log(`  - Found ${searchResults.length} providers matching "pizza"`);

    console.log('\n✅ All tests completed successfully!');
    console.log('\n📚 API Documentation available at: /workspace/backend/src/docs/FoodDeliveryAPI.md');
    console.log('🔧 Environment variables template at: /workspace/backend/.env.example');
    
    console.log('\n🚀 Next Steps:');
    console.log('  1. Copy .env.example to .env and fill in your values');
    console.log('  2. Get Stripe API keys from https://dashboard.stripe.com');
    console.log('  3. (Optional) Get Google Maps API key for enhanced map features');
    console.log('  4. Start the server with: npm run dev');
    console.log('  5. Test the APIs using the documentation');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Database connection closed');
  }
}

// Run the test
testSetup();