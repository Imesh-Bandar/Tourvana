# Tourvana Backend API

A comprehensive Node.js/Express backend API for the Tourvana tourism platform, featuring multi-role authentication, booking management, and provider verification systems.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication with role-based access control
- Multi-role user system (Admin, Event Manager, Hotel Manager, Food Provider, Tour Guide, Customer)
- Provider verification and approval workflow
- Secure password hashing with bcrypt

### Core Functionality
- **Event Management**: CRUD operations for events with booking management
- **Hotel Management**: Room and package management with availability checking
- **Booking System**: Comprehensive booking system for events and rooms
- **Search & Discovery**: Advanced search with filters for all provider types
- **Admin Panel**: User management and provider approval system
- **File Uploads**: Image upload with Cloudinary integration

### Security Features
- Helmet.js for security headers
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS configuration
- Error handling middleware

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer + Cloudinary
- **Validation**: express-validator
- **Security**: Helmet, CORS, bcryptjs
- **Development**: Nodemon, Morgan (logging)

## 📦 Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   PORT=8085
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/tourvana
   JWT_SECRET=your_super_secret_jwt_key_here
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ADMIN_EMAIL=admin@tourvana.com
   ADMIN_PASSWORD=Admin@123
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 🔗 API Endpoints

### Authentication
```
POST   /api/v1/auth/register          # User registration
POST   /api/v1/auth/login             # User login
GET    /api/v1/auth/me                # Get current user
PUT    /api/v1/auth/edit/profile      # Update profile
POST   /api/v1/auth/change-password   # Change password
```

### Admin Management
```
GET    /api/v1/admin/stats                           # Dashboard statistics
GET    /api/v1/admin/users                           # Get all users
GET    /api/v1/admin/users/pending-verification      # Pending users
GET    /api/v1/admin/users/:userId                   # User details
PUT    /api/v1/admin/users/verify/:providerType      # Approve/reject provider
PUT    /api/v1/admin/users/verify/:providerType/documents  # Verify documents
PUT    /api/v1/admin/users/:userId/status            # Activate/deactivate user
```

### Event Management
```
GET    /api/v1/events                 # Get all events (public)
GET    /api/v1/events/manager         # Get manager's events
GET    /api/v1/events/stats           # Event statistics
GET    /api/v1/events/:id             # Get single event
POST   /api/v1/events                 # Create event (FormData)
PUT    /api/v1/events/:id             # Update event
DELETE /api/v1/events/:id             # Delete event
```

### Room Management
```
GET    /api/v1/rooms                  # Get rooms
GET    /api/v1/rooms/available        # Check availability
GET    /api/v1/rooms/stats            # Room statistics
GET    /api/v1/rooms/bookings         # Room bookings
GET    /api/v1/rooms/:id              # Get single room
POST   /api/v1/rooms                  # Create room (FormData)
PUT    /api/v1/rooms/:id              # Update room
DELETE /api/v1/rooms/:id              # Delete room
POST   /api/v1/rooms/book/:id         # Book room
```

### Package Management
```
GET    /api/v1/packages               # Get packages
GET    /api/v1/packages/:id           # Get single package
POST   /api/v1/packages               # Create package (FormData)
PUT    /api/v1/packages/:id           # Update package
DELETE /api/v1/packages/:id           # Delete package
```

### Booking Management
```
GET    /api/v1/bookings/user/:userId      # User bookings
GET    /api/v1/bookings/event/:eventId    # Event bookings
POST   /api/v1/bookings                   # Create booking
PUT    /api/v1/bookings/:id               # Update booking status
DELETE /api/v1/bookings/:id               # Cancel booking
```

### Search & Discovery
```
GET    /api/v1/search/tour-guides      # Search tour guides
GET    /api/v1/search/events           # Search events
GET    /api/v1/search/hotels           # Search hotels
GET    /api/v1/search/food-providers   # Search food providers
GET    /api/v1/search/provider/:id     # Get provider details
```

## 🔐 Authentication

### JWT Token Usage
```bash
# Include in request headers
Authorization: Bearer <jwt_token>
```

### Sample Login Request
```bash
curl -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@tourvana.com",
    "password": "Admin@123"
  }'
```

## 👤 User Roles & Permissions

### Admin
- Full system access
- User management and approval
- System statistics and monitoring

### Event Manager
- Create and manage events
- Handle event bookings
- View event analytics

### Hotel Manager  
- Manage rooms and packages
- Handle room bookings
- View booking statistics

### Tour Guide
- Profile management
- Availability management
- Booking notifications

### Food Provider
- Restaurant profile management
- Menu and service management
- Customer interactions

### Customer
- Browse and search providers
- Make bookings
- Manage booking history

## 📝 Sample Data

The system includes sample data for testing:

### Login Credentials
```
Admin:          admin@tourvana.com / Admin@123
Customer:       customer@example.com / password123
Event Manager:  events@example.com / password123
Hotel Manager:  hotel@example.com / password123
Tour Guide:     guide@example.com / password123
Food Provider:  food@example.com / password123
```

### API Usage Examples

#### Create Event
```bash
curl -X POST http://localhost:8085/api/v1/events \
  -H "Authorization: Bearer <token>" \
  -F "title=Cultural Performance" \
  -F "description=Traditional dance show" \
  -F "event_date=2024-12-15" \
  -F "start_time=19:00" \
  -F "end_time=21:00" \
  -F "price=25" \
  -F "capacity=100" \
  -F "category=Cultural" \
  -F "image=@event-image.jpg"
```

#### Search Tour Guides
```bash
curl "http://localhost:8085/api/v1/search/tour-guides?location=Colombo&sort=rating_desc&limit=10"
```

#### Approve Provider
```bash
curl -X PUT http://localhost:8085/api/v1/admin/users/verify/hotel_manager \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "60f7b3b3b3b3b3b3b3b3b3b3",
    "approved": true
  }'
```

## 🗃 Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  primary_role: Enum,
  verification_status: Enum,
  profile_picture: String,
  roles: {
    tour_guide: { ... },
    hotel_manager: { ... },
    event_manager: { ... },
    food_provider: { ... }
  },
  rating: Number,
  review_count: Number,
  is_active: Boolean
}
```

### Event Model
```javascript
{
  manager_id: ObjectId,
  title: String,
  description: String,
  event_date: Date,
  start_time: String,
  end_time: String,
  price: Number,
  capacity: Number,
  registered_count: Number,
  category: String,
  image_url: String,
  is_featured: Boolean,
  is_active: Boolean
}
```

### Room Model
```javascript
{
  hotel_manager_id: ObjectId,
  room_number: String,
  room_type: String,
  price_per_night: Number,
  capacity: Number,
  amenities: [String],
  description: String,
  image_urls: [String],
  is_available: Boolean
}
```

### Booking Model
```javascript
{
  event_id: ObjectId (optional),
  room_id: ObjectId (optional),
  user_id: ObjectId,
  status: Enum,
  booking_date: Date,
  check_in_date: Date (for rooms),
  check_out_date: Date (for rooms),
  guests: Number,
  attendees: Number,
  total_amount: Number,
  payment_status: Enum
}
```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Manual Testing
Use the provided sample data and test with tools like:
- Postman
- curl
- Thunder Client (VS Code extension)

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=8085
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-super-secure-production-secret
CLOUDINARY_CLOUD_NAME=your-production-cloudinary
# ... other production configs
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8085
CMD ["npm", "start"]
```

## 🔧 Development

### Project Structure
```
backend/
├── models/          # Mongoose models
├── routes/          # Express routes
├── middleware/      # Custom middleware
├── utils/           # Utility functions
├── scripts/         # Database scripts
├── server.js        # Main server file
└── package.json
```

### Adding New Features
1. Create/update models in `models/`
2. Add routes in `routes/`
3. Add middleware if needed
4. Update documentation
5. Add tests

## 📊 Monitoring

### Health Check
```bash
GET /health
```

### Logging
- Development: Console logging with Morgan
- Production: File-based logging recommended

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API documentation
- Review sample requests
- Check server logs for errors
- Ensure MongoDB is running
- Verify environment variables