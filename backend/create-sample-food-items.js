// Script to create sample food items for testing
import mongoose from 'mongoose';
import FoodItem from './src/models/FoodItem.Model.js';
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

const createSampleFoodItems = async () => {
    try {
        await connectDB();

        // Find food providers
        const foodProviders = await User.find({
            primary_role: 'food_provider',
            verification_status: 'verified'
        }).limit(5);

        if (foodProviders.length === 0) {
            console.log('❌ No food providers found. Please register some food providers first.');
            return;
        }

        console.log(`Found ${foodProviders.length} food providers`);

        // Sample food items for each provider
        const sampleItems = [
            // Italian Restaurant Items
            {
                name: 'Margherita Pizza',
                description: 'Classic pizza with fresh tomatoes, mozzarella, and basil',
                price: 18.99,
                category: 'main_course',
                ingredients: ['tomato sauce', 'mozzarella cheese', 'fresh basil', 'olive oil'],
                dietary_info: ['vegetarian'],
                preparation_time: 15,
                is_available: true
            },
            {
                name: 'Spaghetti Carbonara',
                description: 'Traditional Italian pasta with eggs, cheese, and pancetta',
                price: 16.99,
                category: 'main_course',
                ingredients: ['spaghetti', 'eggs', 'parmesan cheese', 'pancetta', 'black pepper'],
                dietary_info: [],
                preparation_time: 20,
                is_available: true
            },
            {
                name: 'Caesar Salad',
                description: 'Fresh romaine lettuce with Caesar dressing and croutons',
                price: 12.99,
                category: 'appetizer',
                ingredients: ['romaine lettuce', 'caesar dressing', 'croutons', 'parmesan cheese'],
                dietary_info: ['vegetarian'],
                preparation_time: 10,
                is_available: true
            },
            {
                name: 'Tiramisu',
                description: 'Classic Italian dessert with coffee and mascarpone',
                price: 8.99,
                category: 'dessert',
                ingredients: ['mascarpone', 'coffee', 'ladyfingers', 'cocoa powder'],
                dietary_info: ['vegetarian'],
                preparation_time: 5,
                is_available: true
            },

            // Asian Restaurant Items
            {
                name: 'Chicken Pad Thai',
                description: 'Stir-fried rice noodles with chicken, vegetables, and peanuts',
                price: 15.99,
                category: 'main_course',
                ingredients: ['rice noodles', 'chicken', 'bean sprouts', 'peanuts', 'lime'],
                dietary_info: ['gluten_free'],
                preparation_time: 18,
                is_available: true
            },
            {
                name: 'Vegetable Spring Rolls',
                description: 'Crispy spring rolls filled with fresh vegetables',
                price: 9.99,
                category: 'appetizer',
                ingredients: ['spring roll wrapper', 'cabbage', 'carrots', 'mushrooms'],
                dietary_info: ['vegetarian', 'vegan'],
                preparation_time: 12,
                is_available: true
            },
            {
                name: 'Green Curry',
                description: 'Spicy Thai curry with coconut milk and vegetables',
                price: 17.99,
                category: 'main_course',
                ingredients: ['coconut milk', 'green curry paste', 'vegetables', 'thai basil'],
                dietary_info: ['vegetarian', 'vegan', 'gluten_free'],
                preparation_time: 25,
                is_available: true
            },
            {
                name: 'Mango Sticky Rice',
                description: 'Traditional Thai dessert with sweet sticky rice and mango',
                price: 7.99,
                category: 'dessert',
                ingredients: ['sticky rice', 'coconut milk', 'mango', 'sugar'],
                dietary_info: ['vegetarian', 'vegan', 'gluten_free'],
                preparation_time: 8,
                is_available: true
            },

            // American Diner Items
            {
                name: 'Classic Cheeseburger',
                description: 'Juicy beef patty with cheese, lettuce, tomato, and pickles',
                price: 14.99,
                category: 'main_course',
                ingredients: ['beef patty', 'cheddar cheese', 'lettuce', 'tomato', 'pickles', 'bun'],
                dietary_info: [],
                preparation_time: 15,
                is_available: true
            },
            {
                name: 'Buffalo Wings',
                description: 'Spicy chicken wings served with blue cheese dip',
                price: 11.99,
                category: 'appetizer',
                ingredients: ['chicken wings', 'buffalo sauce', 'blue cheese', 'celery'],
                dietary_info: ['gluten_free'],
                preparation_time: 20,
                is_available: true
            },
            {
                name: 'Chocolate Milkshake',
                description: 'Rich and creamy chocolate milkshake topped with whipped cream',
                price: 6.99,
                category: 'beverage',
                ingredients: ['vanilla ice cream', 'chocolate syrup', 'milk', 'whipped cream'],
                dietary_info: ['vegetarian'],
                preparation_time: 5,
                is_available: true
            },
            {
                name: 'Apple Pie',
                description: 'Homemade apple pie with a flaky crust',
                price: 6.99,
                category: 'dessert',
                ingredients: ['apples', 'cinnamon', 'sugar', 'pie crust', 'butter'],
                dietary_info: ['vegetarian'],
                preparation_time: 10,
                is_available: true
            }
        ];

        // Create food items for each provider
        let totalCreated = 0;
        for (const provider of foodProviders) {
            console.log(`Creating items for provider: ${provider.name}`);
            
            // Randomly select 6-8 items for each provider
            const numItems = Math.floor(Math.random() * 3) + 6; // 6-8 items
            const selectedItems = sampleItems
                .sort(() => 0.5 - Math.random())
                .slice(0, numItems);

            for (const itemData of selectedItems) {
                const foodItem = new FoodItem({
                    ...itemData,
                    provider_id: provider._id
                });

                await foodItem.save();
                totalCreated++;
            }
        }

        console.log(`✅ Created ${totalCreated} food items for ${foodProviders.length} providers`);
        
        // Display summary
        const itemCounts = await FoodItem.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'provider_id',
                    foreignField: '_id',
                    as: 'provider'
                }
            },
            {
                $unwind: '$provider'
            },
            {
                $group: {
                    _id: '$provider.name',
                    count: { $sum: 1 }
                }
            }
        ]);

        console.log('\n📊 Items per provider:');
        itemCounts.forEach(item => {
            console.log(`  ${item._id}: ${item.count} items`);
        });

    } catch (error) {
        console.error('❌ Error creating sample food items:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
};

// Run the script
createSampleFoodItems();