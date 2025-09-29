import mongoose from 'mongoose';
import User from './src/models/Auth/User.Model.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tourvana');
    console.log('Connected to MongoDB');

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: 'admin@tourvana.com' });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@tourvana.com',
      password_hash: 'admin123', // This will be hashed by the pre-save hook
      contact_number: '+1234567890',
      primary_role: 'admin',
      verification_status: 'verified',
      is_active: true,
      roles: {
        admin: {
          admin_level: 'super',
          assigned_at: new Date()
        }
      }
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    console.log('Email: admin@tourvana.com');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
};

createAdminUser();