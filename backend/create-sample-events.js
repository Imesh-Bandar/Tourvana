// Script to create sample events for testing
import mongoose from 'mongoose';
import EventModel from './src/models/EventManager/EventModel.js';
import User from './src/models/Auth/User.Model.js';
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

const createSampleEvents = async () => {
    try {
        await connectDB();

        // Find event managers
        const eventManagers = await User.find({
            primary_role: 'event_manager',
            verification_status: 'verified'
        }).limit(3);

        if (eventManagers.length === 0) {
            console.log('❌ No event managers found. Please register some event managers first.');
            return;
        }

        console.log(`Found ${eventManagers.length} event managers`);

        // Sample events
        const sampleEvents = [
            {
                title: 'Summer Music Festival 2024',
                description: 'Join us for an amazing summer music festival featuring top artists from around the world. Experience live performances, food trucks, and great vibes!',
                event_type: 'festival',
                cover_image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
                event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                start_time: '18:00',
                end_time: '23:00',
                location: 'Central Park, New York',
                venue_name: 'Central Park Bandshell',
                capacity: 500,
                sold_tickets: 0,
                ticket_price: 75.00,
                is_public: true,
                is_active: true,
                status: 'published',
                requirements: 'Valid ID required. No outside food or drinks.',
                age_restrictions: 'All ages welcome',
                categories: ['music', 'festival', 'outdoor'],
                tags: ['music', 'festival', 'summer', 'live music']
            },
            {
                title: 'Tech Conference 2024',
                description: 'The biggest tech conference of the year! Learn from industry leaders, network with professionals, and discover the latest trends in technology.',
                event_type: 'conference',
                cover_image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
                event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
                start_time: '09:00',
                end_time: '17:00',
                location: 'Convention Center, San Francisco',
                venue_name: 'SF Convention Center',
                capacity: 1000,
                sold_tickets: 0,
                ticket_price: 299.00,
                is_public: true,
                is_active: true,
                status: 'published',
                requirements: 'Professional attire recommended. Laptop recommended for workshops.',
                age_restrictions: '18+ only',
                categories: ['technology', 'conference', 'professional'],
                tags: ['tech', 'conference', 'networking', 'professional']
            },
            {
                title: 'Art Exhibition Opening',
                description: 'Experience contemporary art from emerging and established artists. Wine and cheese reception included.',
                event_type: 'art',
                cover_image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800',
                event_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
                start_time: '19:00',
                end_time: '22:00',
                location: 'Modern Art Gallery, Los Angeles',
                venue_name: 'LA Modern Art Gallery',
                capacity: 200,
                sold_tickets: 0,
                ticket_price: 25.00,
                is_public: true,
                is_active: true,
                status: 'published',
                requirements: 'Smart casual attire. Wine and cheese provided.',
                age_restrictions: '21+ for wine service',
                categories: ['art', 'exhibition', 'culture'],
                tags: ['art', 'exhibition', 'culture', 'wine']
            },
            {
                title: 'Cooking Workshop: Italian Cuisine',
                description: 'Learn to cook authentic Italian dishes with our professional chef. All ingredients and equipment provided.',
                event_type: 'workshop',
                cover_image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800',
                event_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
                start_time: '14:00',
                end_time: '18:00',
                location: 'Culinary School, Chicago',
                venue_name: 'Chicago Culinary Institute',
                capacity: 30,
                sold_tickets: 0,
                ticket_price: 89.00,
                is_public: true,
                is_active: true,
                status: 'published',
                requirements: 'Aprons provided. Please inform of any food allergies.',
                age_restrictions: '16+ only',
                categories: ['cooking', 'workshop', 'food'],
                tags: ['cooking', 'italian', 'workshop', 'food']
            },
            {
                title: 'Charity Fundraiser Gala',
                description: 'Join us for an elegant evening supporting local children\'s charities. Dinner, dancing, and silent auction included.',
                event_type: 'charity',
                cover_image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800',
                event_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
                start_time: '18:30',
                end_time: '23:30',
                location: 'Grand Hotel Ballroom, Miami',
                venue_name: 'Miami Grand Hotel',
                capacity: 300,
                sold_tickets: 0,
                ticket_price: 150.00,
                is_public: true,
                is_active: true,
                status: 'published',
                requirements: 'Formal attire required. Valet parking available.',
                age_restrictions: '21+ only',
                categories: ['charity', 'gala', 'fundraising'],
                tags: ['charity', 'gala', 'fundraising', 'elegant']
            },
            {
                title: 'Free Community Yoga Session',
                description: 'Join us for a relaxing yoga session in the park. All levels welcome. Bring your own mat.',
                event_type: 'workshop',
                cover_image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
                event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                start_time: '08:00',
                end_time: '09:30',
                location: 'Riverside Park, Portland',
                venue_name: 'Riverside Park Pavilion',
                capacity: 50,
                sold_tickets: 0,
                ticket_price: 0.00,
                is_public: true,
                is_active: true,
                status: 'published',
                requirements: 'Bring your own yoga mat. Water provided.',
                age_restrictions: 'All ages welcome',
                categories: ['wellness', 'yoga', 'community'],
                tags: ['yoga', 'wellness', 'free', 'community']
            }
        ];

        // Clear existing events
        await EventModel.deleteMany({});
        console.log('✅ Cleared existing events');

        // Create events for each manager
        let totalCreated = 0;
        for (let i = 0; i < eventManagers.length; i++) {
            const manager = eventManagers[i];
            console.log(`Creating events for manager: ${manager.name}`);

            // Assign 2 events per manager
            const eventsForManager = sampleEvents.slice(i * 2, (i + 1) * 2);

            for (const eventData of eventsForManager) {
                const event = new EventModel({
                    ...eventData,
                    manager_id: manager._id
                });

                await event.save();
                totalCreated++;
                console.log(`  ✅ Created: ${event.title}`);
            }
        }

        console.log(`\n🎉 Sample events creation complete!`);
        console.log(`   📊 Total events: ${totalCreated}`);
        console.log(`   👥 Event managers: ${eventManagers.length}`);

        // Display summary
        const eventSummary = await EventModel.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'manager_id',
                    foreignField: '_id',
                    as: 'manager'
                }
            },
            {
                $unwind: '$manager'
            },
            {
                $group: {
                    _id: '$manager.name',
                    count: { $sum: 1 },
                    events: { $push: '$title' }
                }
            }
        ]);

        console.log('\n📋 Events per manager:');
        eventSummary.forEach(item => {
            console.log(`   ${item._id}: ${item.count} events`);
            item.events.forEach(eventTitle => {
                console.log(`     - ${eventTitle}`);
            });
        });

    } catch (error) {
        console.error('❌ Error creating sample events:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
};

// Run the script
createSampleEvents();
