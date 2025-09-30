# Tourvana - Complete Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (already configured)
- Git

### 1. Environment Setup

The `.env` file is already configured with your MongoDB Atlas connection:

```env
# Server Configuration
PORT=8085
NODE_ENV=development

# Database Configuration
USERNAME=imeshfsdinfo
PASSWORD=ruM17fFQwMbxmcGZ
MONGO_URL=mongodb+srv://imeshfsdinfo:ruM17fFQwMbxmcGZ@cluster0.wucqjwn.mongodb.net/Touvana?retryWrites=true&w=majority&appName=Cluster0

# JWT Configuration
JWT_EXPIRE=7d
JWT_SECRET=localtourguide
JWT_REFRESH_EXPIRE=30d
JWT_REFRESH_SECRET=localtourguideRefresh

# API URL
VITE_API_URL=http://localhost:8085/api/v1
```

**Frontend .env** is also configured in `/frontend/.env`:
```env
VITE_API_URL=http://localhost:8085/api/v1
```

### 2. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Start the Application

```bash
# Start backend (from root directory)
npm run dev

# Start frontend (in another terminal)
cd frontend
npm start
```

## 🏗️ Project Structure

```
tourvana/
├── backend/
│   ├── server.js                 # Main server file
│   ├── src/
│   │   ├── controller/
│   │   │   ├── admin/            # Admin dashboard
│   │   │   ├── auth/             # Authentication
│   │   │   ├── profile/          # Profile management
│   │   │   └── search/           # Provider search
│   │   ├── middleware/
│   │   │   ├── Auth/             # Authentication middleware
│   │   │   └── upload.js         # File upload handling
│   │   ├── models/
│   │   │   └── Auth/User.Model.js # User model with roles
│   │   └── routes/
│   │       ├── admin/            # Admin routes
│   │       ├── auth/             # Auth routes
│   │       ├── profile/          # Profile routes
│   │       └── search/           # Search routes
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Admin/            # Admin components
│   │   │   ├── Cards/            # Provider cards
│   │   │   ├── Search/           # Search components
│   │   │   └── common/           # Shared components
│   │   ├── pages/
│   │   │   ├── Admin/            # Admin pages
│   │   │   ├── Home/             # Home & landing pages
│   │   │   └── Profile/          # Profile pages
│   │   └── services/
│   │       └── api.js            # API service layer
└── uploads/                      # File uploads directory
```

## 🎯 Features Implemented

### ✅ Backend Features

1. **User Management & Authentication**
   - JWT-based authentication
   - Role-based access control (admin, tourist, tour_guide, food_provider, event_manager, hotel_manager)
   - Profile management with image uploads
   - User verification system

2. **Search & Discovery**
   - Advanced provider search with filters
   - Category-based browsing
   - Search suggestions/autocomplete
   - Pagination support
   - Location and date filtering

3. **Admin Dashboard**
   - User statistics and role counts
   - Provider approval/rejection
   - User management
   - Report generation (JSON/CSV)

4. **File Upload System**
   - Profile picture uploads
   - Document verification for providers
   - Secure file handling with validation

### ✅ Frontend Features

1. **Landing Page**
   - Hero section with search
   - Category exploration
   - Featured providers
   - Testimonials
   - Responsive design

2. **Search & Browse**
   - Advanced search bar with filters
   - Provider cards with ratings
   - Pagination
   - Category filtering
   - Sort options

3. **Admin Dashboard**
   - User statistics
   - Role distribution charts
   - User management table
   - Provider approval workflow
   - Report generation

4. **Profile Management**
   - Role-specific profile forms
   - Image upload functionality
   - Document upload for providers

## 🔧 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/me` - Get current user
- `PUT /api/v1/auth/edit/profile` - Update profile (legacy)

### Profile Management
- `GET /api/v1/profile` - Get user profile
- `PUT /api/v1/profile` - Update profile with files
- `POST /api/v1/profile/upload-picture` - Upload profile picture

### Search & Discovery
- `GET /api/v1/search/providers` - Search providers with filters
- `GET /api/v1/search/providers/:id` - Get provider details
- `GET /api/v1/search/category/:category` - Get providers by category
- `GET /api/v1/search/suggestions` - Get search suggestions

### Admin
- `GET /api/v1/admin/dashboard/stats` - Dashboard statistics
- `GET /api/v1/admin/users` - Get all users with pagination
- `GET /api/v1/admin/users/:id` - Get user details
- `PUT /api/v1/admin/users/:id/status` - Update user status
- `PUT /api/v1/admin/users/:id/provider-status` - Approve/reject providers
- `GET /api/v1/admin/reports/users` - Generate user reports

## 🧪 Testing

### Backend Testing
```bash
# Test API endpoints
node test-backend.js
```

### Frontend Testing
1. Open http://localhost:3000
2. Test landing page functionality
3. Try search with different filters
4. Test user registration/login
5. Test admin dashboard (create admin user first)

## 📱 User Roles & Access

### Tourist
- Browse and search providers
- View provider details
- Manage personal profile
- Access: Landing page, search, profile

### Providers (Food, Tour Guide, Event Manager, Hotel Manager)
- Manage business profile
- Upload verification documents
- View bookings (future feature)
- Access: Profile management, dashboard

### Admin
- Manage all users
- Approve/reject providers
- View statistics and reports
- Generate reports
- Access: Admin dashboard, user management

## 🎨 Design Features

### Landing Page (Tourists)
- Hero section with search
- Category cards
- Featured providers
- Testimonials
- Call-to-action sections

### Home Page (All Users)
- Advanced search bar
- Filter options
- Provider cards with ratings
- Pagination
- Responsive grid layout

### Admin Dashboard
- Statistics overview
- Role distribution
- User management table
- Provider approval workflow
- Report generation tools

## 🔒 Security Features

- JWT authentication
- Role-based access control
- File upload validation
- Rate limiting
- CORS protection
- Input validation
- Secure password hashing

## 🚀 Deployment Notes

### Environment Variables
Update the following for production:
- `JWT_SECRET` - Use a strong, unique secret
- `MONGODB_URI` - Production database URL
- `CORS_ORIGIN` - Frontend domain
- `NODE_ENV=production`

### File Uploads
- Configure proper file storage (AWS S3, etc.)
- Set up CDN for image delivery
- Implement file cleanup routines

### Database
- Set up MongoDB indexes for search performance
- Configure database backups
- Set up monitoring

## 🐛 Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check MongoDB is running
   - Verify .env file exists
   - Check port 8085 is available

2. **Search not working**
   - Ensure backend is running on port 8085
   - Check CORS settings
   - Verify database has test data

3. **File uploads failing**
   - Check uploads/ directory exists
   - Verify file permissions
   - Check file size limits

4. **Admin dashboard empty**
   - Create test users with different roles
   - Ensure admin user exists
   - Check authentication

### Creating Test Data

```javascript
// Create test users via API or directly in MongoDB
// Example: Create an admin user
{
  name: "Admin User",
  email: "admin@tourvana.com",
  password_hash: "hashed_password",
  primary_role: "admin",
  verification_status: "verified",
  is_active: true
}
```

## 📞 Support

For issues or questions:
1. Check the console logs
2. Verify API endpoints with test script
3. Check network requests in browser dev tools
4. Review this guide for configuration

## 🔄 Next Steps

Future enhancements to consider:
1. Real-time notifications
2. Booking system integration
3. Payment processing
4. Review and rating system
5. Chat/messaging system
6. Mobile app
7. Advanced analytics
8. Multi-language support