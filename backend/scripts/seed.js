const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Room = require('../models/Room');
const Package = require('../models/Package');
const Booking = require('../models/Booking');
require('dotenv').config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Room.deleteMany({}),
      Package.deleteMany({}),
      Booking.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // Create admin user
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@tourvana.com',
      password: 'Admin@123',
      primary_role: 'admin',
      verification_status: 'verified'
    });
    await admin.save();

    // Create sample customers
    const customers = await User.insertMany([
      {
        name: 'John Doe',
        email: 'customer@example.com',
        password: 'password123',
        primary_role: 'customer',
        verification_status: 'verified'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        primary_role: 'customer',
        verification_status: 'verified'
      }
    ]);

    // Create sample event manager
    const eventManager = new User({
      name: 'Alice Johnson',
      email: 'events@example.com',
      password: 'password123',
      primary_role: 'event_manager',
      verification_status: 'verified',
      roles: {
        event_manager: {
          approval_status: 'approved',
          company_name: 'EventPro Solutions',
          experience_years: 5,
          event_types: ['Corporate', 'Wedding', 'Concert'],
          portfolio_url: 'https://eventpro.com',
          approved_by: admin._id,
          approval_date: new Date()
        }
      }
    });
    await eventManager.save();

    // Create sample hotel manager
    const hotelManager = new User({
      name: 'Bob Wilson',
      email: 'hotel@example.com',
      password: 'password123',
      primary_role: 'hotel_manager',
      verification_status: 'verified',
      roles: {
        hotel_manager: {
          approval_status: 'approved',
          hotel_name: 'Grand Plaza Hotel',
          hotel_address: '123 Main Street, Colombo, Sri Lanka',
          contact_number: '+94112345678',
          license_number: 'HTL-2023-001',
          approved_by: admin._id,
          approval_date: new Date()
        }
      }
    });
    await hotelManager.save();

    // Create sample tour guide
    const tourGuide = new User({
      name: 'Charlie Brown',
      email: 'guide@example.com',
      password: 'password123',
      primary_role: 'tour_guide',
      verification_status: 'verified',
      rating: 4.5,
      review_count: 23,
      roles: {
        tour_guide: {
          approval_status: 'approved',
          experience_years: 8,
          languages: ['English', 'Sinhala', 'Tamil'],
          specializations: ['Historical Tours', 'Wildlife Safari', 'Cultural Tours'],
          hourly_rate: 25,
          bio: 'Experienced tour guide with deep knowledge of Sri Lankan culture and history.',
          location: 'Colombo, Sri Lanka',
          approved_by: admin._id,
          approval_date: new Date()
        }
      }
    });
    await tourGuide.save();

    // Create sample food provider
    const foodProvider = new User({
      name: 'David Kumar',
      email: 'food@example.com',
      password: 'password123',
      primary_role: 'food_provider',
      verification_status: 'verified',
      rating: 4.2,
      review_count: 15,
      roles: {
        food_provider: {
          approval_status: 'approved',
          restaurant_name: 'Spice Garden Restaurant',
          cuisine_types: ['Sri Lankan', 'Indian', 'Chinese'],
          location: 'Kandy, Sri Lanka',
          contact_number: '+94812345678',
          approved_by: admin._id,
          approval_date: new Date()
        }
      }
    });
    await foodProvider.save();

    // Create sample events
    const events = await Event.insertMany([
      {
        manager_id: eventManager._id,
        title: 'Cultural Dance Performance',
        description: 'Traditional Sri Lankan cultural dance performance featuring Kandyan dancers.',
        event_date: new Date('2024-12-15'),
        start_time: '19:00',
        end_time: '21:00',
        price: 15,
        capacity: 100,
        registered_count: 25,
        category: 'Cultural',
        location: 'Kandy Cultural Centre',
        is_featured: true,
        is_active: true
      },
      {
        manager_id: eventManager._id,
        title: 'Cooking Workshop',
        description: 'Learn to cook authentic Sri Lankan cuisine with professional chefs.',
        event_date: new Date('2024-12-20'),
        start_time: '10:00',
        end_time: '14:00',
        price: 35,
        capacity: 20,
        registered_count: 12,
        category: 'Workshop',
        location: 'Culinary Institute Colombo',
        is_featured: false,
        is_active: true
      }
    ]);

    // Create sample rooms
    const rooms = await Room.insertMany([
      {
        hotel_manager_id: hotelManager._id,
        room_number: '101',
        room_type: 'Deluxe',
        price_per_night: 120,
        capacity: 2,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar'],
        description: 'Spacious deluxe room with city view and modern amenities.',
        is_available: true
      },
      {
        hotel_manager_id: hotelManager._id,
        room_number: '201',
        room_type: 'Suite',
        price_per_night: 200,
        capacity: 4,
        amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Balcony', 'Kitchen'],
        description: 'Luxury suite with separate living area and panoramic ocean view.',
        is_available: true
      }
    ]);

    // Create sample packages
    const packages = await Package.insertMany([
      {
        hotel_manager_id: hotelManager._id,
        name: 'Honeymoon Package',
        description: 'Romantic 3-day package including accommodation, meals, and spa treatments.',
        price: 450,
        duration_days: 3,
        included_services: ['Accommodation', 'Breakfast', 'Dinner', 'Spa Treatment', 'Room Decoration'],
        category: 'honeymoon',
        max_guests: 2,
        is_active: true
      }
    ]);

    // Create sample bookings
    const bookings = await Booking.insertMany([
      {
        event_id: events[0]._id,
        user_id: customers[0]._id,
        status: 'approved',
        attendees: 2,
        total_amount: 30,
        booking_date: new Date()
      },
      {
        room_id: rooms[0]._id,
        user_id: customers[1]._id,
        status: 'pending',
        check_in_date: new Date('2024-12-10'),
        check_out_date: new Date('2024-12-12'),
        guests: 2,
        total_amount: 240,
        booking_date: new Date()
      }
    ]);

    console.log('Sample data created successfully!');
    console.log('\nSample Login Credentials:');
    console.log('Admin: admin@tourvana.com / Admin@123');
    console.log('Customer: customer@example.com / password123');
    console.log('Event Manager: events@example.com / password123');
    console.log('Hotel Manager: hotel@example.com / password123');
    console.log('Tour Guide: guide@example.com / password123');
    console.log('Food Provider: food@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;