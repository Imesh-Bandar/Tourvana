const User = require('../models/User');

const createAdminUser = async () => {
  try {
    // Check if admin user already exists
    const existingAdmin = await User.findOne({ 
      email: process.env.ADMIN_EMAIL || 'admin@tourvana.com' 
    });

    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const adminUser = new User({
      name: 'System Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@tourvana.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      primary_role: 'admin',
      verification_status: 'verified',
      is_active: true
    });

    await adminUser.save();
    console.log('Admin user created successfully');
    console.log(`Email: ${adminUser.email}`);
    console.log(`Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};

module.exports = createAdminUser;