import mongoose from 'mongoose';
import FoodProvider from '../models/Food/FoodProvider.Model.js';
import FoodBooking from '../models/Food/FoodBooking.Model.js';

/**
 * Create database indexes for optimal performance
 */
export const createDatabaseIndexes = async () => {
  try {
    console.log('Creating database indexes...');

    // FoodProvider indexes
    await FoodProvider.collection.createIndex(
      { 'location': '2dsphere' },
      { name: 'location_2dsphere' }
    );

    await FoodProvider.collection.createIndex(
      { 
        business_name: 'text',
        description: 'text',
        'cuisine_types': 'text',
        'search_tags': 'text',
        'location.address.city': 'text'
      },
      { 
        name: 'text_search_index',
        weights: {
          business_name: 10,
          'cuisine_types': 5,
          description: 3,
          'search_tags': 2,
          'location.address.city': 1
        }
      }
    );

    await FoodProvider.collection.createIndex(
      { 'location': '2dsphere', 'is_active': 1, 'cuisine_types': 1 },
      { name: 'location_active_cuisine_compound' }
    );

    await FoodProvider.collection.createIndex(
      { 'user_id': 1 },
      { name: 'user_id_unique', unique: true }
    );

    await FoodProvider.collection.createIndex(
      { 'rating.average': -1, 'rating.count': -1 },
      { name: 'rating_compound' }
    );

    // FoodBooking indexes
    await FoodBooking.collection.createIndex(
      { 'created_at': -1, 'status': 1 },
      { name: 'created_status_compound' }
    );

    await FoodBooking.collection.createIndex(
      { 'customer_id': 1, 'created_at': -1 },
      { name: 'customer_created_compound' }
    );

    await FoodBooking.collection.createIndex(
      { 'provider_id': 1, 'status': 1, 'created_at': -1 },
      { name: 'provider_status_created_compound' }
    );

    await FoodBooking.collection.createIndex(
      { 'booking_number': 1 },
      { name: 'booking_number_unique', unique: true }
    );

    await FoodBooking.collection.createIndex(
      { 'payment_details.stripe_payment_intent_id': 1 },
      { name: 'stripe_payment_intent' }
    );

    console.log('Database indexes created successfully');
  } catch (error) {
    console.error('Error creating database indexes:', error);
    // Don't throw error, just log it
    // Indexes might already exist
  }
};

export default createDatabaseIndexes;