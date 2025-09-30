// Script to create sample data for testing
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Simple schemas for testing
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password_hash: String,
  primary_role: String,
  verification_status: { type: String, default: 'verified' },
  roles: {
    food_provider: {
      business_name: String,
      description: String,
      cuisine_type: [String],
      license_number: String,
      delivery_areas: [String]
    }
  }
});

const foodItemSchema = new mongoose.Schema({
  provider_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  description: String,
  price: Number,
  category: String,
  ingredients: [String],
  dietary_info: [String],
  preparation_time: Number,
  is_available: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);
const FoodItem = mongoose.model('FoodItem', foodItemSchema);

async function createSampleData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tourism_booking');
    console.log('✅ Connected to MongoDB');

    // Create sample food providers
    const providers = [
      {
        name: 'Mario\'s Italian Kitchen',
        email: 'mario@italian.com',
        password_hash: await bcrypt.hash('password123', 10),
        primary_role: 'food_provider',
        verification_status: 'verified',
        roles: {
          food_provider: {
            business_name: 'Mario\'s Italian Kitchen',
            description: 'Authentic Italian cuisine with fresh ingredients',
            cuisine_type: ['Italian', 'Mediterranean'],
            license_number: 'FP001',
            delivery_areas: ['Downtown', 'Midtown', 'Uptown']
          }
        }
      },
      {
        name: 'Dragon Palace',
        email: 'dragon@palace.com',
        password_hash: await bcrypt.hash('password123', 10),
        primary_role: 'food_provider',
        verification_status: 'verified',
        roles: {
          food_provider: {
            business_name: 'Dragon Palace',
            description: 'Traditional Chinese and Asian fusion dishes',
            cuisine_type: ['Chinese', 'Asian'],
            license_number: 'FP002',
            delivery_areas: ['Downtown', 'Eastside', 'Westside']
          }
        }
      },
      {
        name: 'Burger Junction',
        email: 'burger@junction.com',
        password_hash: await bcrypt.hash('password123', 10),
        primary_role: 'food_provider',
        verification_status: 'verified',
        roles: {
          food_provider: {
            business_name: 'Burger Junction',
            description: 'Gourmet burgers and American classics',
            cuisine_type: ['American', 'Fast Food'],
            license_number: 'FP003',
            delivery_areas: ['Downtown', 'Suburbs', 'University Area']
          }
        }
      }
    ];

    // Clear existing data
    await User.deleteMany({ primary_role: 'food_provider' });
    await FoodItem.deleteMany({});

    // Create providers
    const createdProviders = await User.insertMany(providers);
    console.log(`✅ Created ${createdProviders.length} food providers`);

    // Sample food items
    const foodItems = [
      // Italian items
      {
        name: 'Margherita Pizza',
        description: 'Classic pizza with fresh tomatoes, mozzarella, and basil',
        price: 18.99,
        category: 'main_course',
        ingredients: ['tomato sauce', 'mozzarella cheese', 'fresh basil', 'olive oil'],
        dietary_info: ['vegetarian'],
        preparation_time: 15
      },
      {
        name: 'Spaghetti Carbonara',
        description: 'Traditional Italian pasta with eggs, cheese, and pancetta',
        price: 16.99,
        category: 'main_course',
        ingredients: ['spaghetti', 'eggs', 'parmesan cheese', 'pancetta'],
        dietary_info: [],
        preparation_time: 20
      },
      {
        name: 'Caesar Salad',
        description: 'Fresh romaine lettuce with Caesar dressing and croutons',
        price: 12.99,
        category: 'appetizer',
        ingredients: ['romaine lettuce', 'caesar dressing', 'croutons'],
        dietary_info: ['vegetarian'],
        preparation_time: 10
      },
      {
        name: 'Tiramisu',
        description: 'Classic Italian dessert with coffee and mascarpone',
        price: 8.99,
        category: 'dessert',
        ingredients: ['mascarpone', 'coffee', 'ladyfingers'],
        dietary_info: ['vegetarian'],
        preparation_time: 5
      },

      // Chinese items
      {
        name: 'Sweet and Sour Pork',
        description: 'Crispy pork with pineapple and bell peppers',
        price: 15.99,
        category: 'main_course',
        ingredients: ['pork', 'pineapple', 'bell peppers', 'sweet and sour sauce'],
        dietary_info: [],
        preparation_time: 18
      },
      {
        name: 'Vegetable Spring Rolls',
        description: 'Crispy spring rolls filled with fresh vegetables',
        price: 9.99,
        category: 'appetizer',
        ingredients: ['spring roll wrapper', 'cabbage', 'carrots', 'mushrooms'],
        dietary_info: ['vegetarian', 'vegan'],
        preparation_time: 12
      },
      {
        name: 'Fried Rice',
        description: 'Wok-fried rice with vegetables and your choice of protein',
        price: 13.99,
        category: 'main_course',
        ingredients: ['rice', 'vegetables', 'soy sauce', 'eggs'],
        dietary_info: ['vegetarian'],
        preparation_time: 15
      },

      // American items
      {
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with cheese, lettuce, tomato, and pickles',
        price: 14.99,
        category: 'main_course',
        ingredients: ['beef patty', 'cheddar cheese', 'lettuce', 'tomato', 'pickles'],
        dietary_info: [],
        preparation_time: 15
      },
      {
        name: 'Buffalo Wings',
        description: 'Spicy chicken wings served with blue cheese dip',
        price: 11.99,
        category: 'appetizer',
        ingredients: ['chicken wings', 'buffalo sauce', 'blue cheese'],
        dietary_info: ['gluten_free'],
        preparation_time: 20
      },
      {
        name: 'Chocolate Milkshake',
        description: 'Rich and creamy chocolate milkshake',
        price: 6.99,
        category: 'beverage',
        ingredients: ['vanilla ice cream', 'chocolate syrup', 'milk'],
        dietary_info: ['vegetarian'],
        preparation_time: 5
      }
    ];

    // Create food items for each provider
    let totalItems = 0;
    for (let i = 0; i < createdProviders.length; i++) {
      const provider = createdProviders[i];
      const itemsForProvider = foodItems.map(item => ({
        ...item,
        provider_id: provider._id
      }));

      await FoodItem.insertMany(itemsForProvider);
      totalItems += itemsForProvider.length;
      console.log(`✅ Created ${itemsForProvider.length} items for ${provider.name}`);
    }

    console.log(`\n🎉 Sample data creation complete!`);
    console.log(`   📊 Total providers: ${createdProviders.length}`);
    console.log(`   🍽️ Total food items: ${totalItems}`);
    
    // Display summary
    const summary = await FoodItem.aggregate([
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

    console.log('\n📋 Items per provider:');
    summary.forEach(item => {
      console.log(`   ${item._id}: ${item.count} items`);
    });

  } catch (error) {
    console.error('❌ Error creating sample data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

createSampleData();