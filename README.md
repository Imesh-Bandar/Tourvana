# Tourvana - Complete Tourism Platform

A comprehensive full-stack tourism platform built with React frontend and Node.js/Express backend, featuring multi-role authentication, provider management, booking systems, and admin controls.

## 🚀 Features

### Authentication & Authorization
- Multi-step registration with role selection
- JWT-based authentication with automatic token refresh
- Role-based access control (Admin, Event Manager, Hotel Manager, Food Provider, Tour Guide, Customer)
- Provider verification system

### Admin Features
- User management dashboard
- Provider verification and approval system
- Comprehensive analytics and reporting
- Document approval workflows

### Event Manager Features
- Event creation and management (CRUD)
- Image upload for events
- Booking management with approve/reject functionality
- Event analytics and reporting

### Hotel Manager Features
- Room management with availability tracking
- Package creation and management
- Booking system with status management
- Revenue reporting

### Customer Features
- Advanced search with filters (location, date, provider type)
- Provider details and booking
- Booking history and management
- Profile management with document uploads

### Common Features
- Responsive design (mobile-first)
- Real-time notifications (toast messages)
- File upload functionality
- Pagination and search
- Loading states and empty states

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with Hooks
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **HTTP Client**: Axios with interceptors
- **Form Handling**: React Hook Form
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Date Handling**: date-fns
- **Build Tool**: Vite
- **Language**: JavaScript (JSX)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer + Cloudinary
- **Validation**: express-validator
- **Security**: Helmet, CORS, bcryptjs

## 📦 Quick Start

### Option 1: One-Command Setup (Recommended)
```bash
# Clone the repository
git clone <repository-url>
cd tourvana

# Start both frontend and backend
./start-dev.sh
```

This will:
- Install all dependencies
- Set up environment files
- Start MongoDB (if available)
- Launch both frontend and backend servers
- Seed sample data

### Option 2: Manual Setup

#### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Docker)
- Git

#### Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Update .env with your MongoDB URI and other configs

# Start MongoDB (choose one)
sudo systemctl start mongod
# OR
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Seed sample data (optional)
npm run seed

# Start backend server
npm run dev
```

#### Frontend Setup
```bash
# In project root
npm install

# Set up environment
cp .env.example .env

# Start frontend server
npm run dev
```

### Access Points
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8085
- **Health Check**: http://localhost:8085/health

## 🏗 Project Structure

```
tourvana/
├── frontend/                # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Auth, etc.)
│   │   ├── lib/           # API client and utilities
│   │   ├── pages/         # Page components
│   │   ├── types/         # TypeScript type definitions
│   │   └── App.jsx        # Main app component
│   ├── public/
│   └── package.json
├── backend/                # Node.js/Express backend API
│   ├── models/            # Mongoose models
│   ├── routes/            # Express routes
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Utility functions
│   ├── scripts/           # Database scripts
│   └── server.js          # Main server file
├── start-dev.sh           # Development startup script
└── README.md

Frontend Structure:
src/
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Modal.jsx
│   │   ├── FormInput.jsx
│   │   ├── FileUploader.jsx
│   │   ├── Pagination.jsx
│   │   ├── SearchBar.jsx
│   │   ├── DateRangePicker.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── Spinner.jsx
│   │   └── EmptyState.jsx
│   ├── layout/
│   │   └── Navbar.jsx
│   └── PrivateRoute.jsx
├── contexts/
│   └── AuthContext.jsx        # Authentication state management
├── lib/
│   └── api.js                 # Axios configuration and API client
├── pages/
│   ├── auth/
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   └── ProfilePage.jsx
│   ├── admin/
│   │   ├── AdminDashboard.jsx
│   │   └── AdminUsersPage.jsx
│   ├── event-manager/
│   │   ├── EventManagerDashboard.jsx
│   │   ├── EventListPage.jsx
│   │   ├── EventFormPage.jsx
│   │   └── EventBookingsPage.jsx
│   ├── hotel-manager/
│   │   ├── HotelManagerDashboard.jsx
│   │   ├── RoomListPage.jsx
│   │   ├── RoomFormPage.jsx
│   │   ├── PackageListPage.jsx
│   │   └── HotelBookingsPage.jsx
│   ├── customer/
│   │   ├── SearchPage.jsx
│   │   ├── ProviderDetailsPage.jsx
│   │   └── BookingHistoryPage.jsx
│   ├── HomePage.jsx
│   ├── UnauthorizedPage.jsx
│   ├── VerificationPendingPage.jsx
│   └── VerificationRejectedPage.jsx
├── types/
│   └── index.ts               # TypeScript type definitions
├── App.jsx
└── main.jsx
```

## 🔐 Authentication

### Demo Credentials

**Admin Account:**
- Email: `admin@tourvana.com`
- Password: `Admin@123`

**Test Accounts:**
- Customer: `customer@example.com` / `password123`
- Event Manager: `events@example.com` / `password123`
- Hotel Manager: `hotel@example.com` / `password123`

### JWT Token Management

The application uses JWT tokens stored in localStorage for development. The API client automatically:
- Attaches `Authorization: Bearer <token>` headers to requests
- Handles 401 responses by redirecting to login
- Clears tokens on logout

## 🌐 API Integration

### Base Configuration
```javascript
const API_BASE_URL = 'http://localhost:8085';
```

### Key API Endpoints

#### Authentication
```javascript
POST /api/v1/auth/login
POST /api/v1/auth/register
PUT /api/v1/auth/edit/profile
```

#### Admin Endpoints
```javascript
GET /api/v1/admin/users/pending-verification
GET /api/v1/admin/users/pending-verification?provider=hotel_manager
PUT /api/v1/admin/users/verify/hotel_manager
PUT /api/v1/admin/users/verify/hotel_manager/documents
GET /api/v1/admin/users/:userId
```

#### Event Management
```javascript
POST /api/v1/events                    # Create event (FormData)
GET /api/v1/events/manager             # Get manager's events
GET /api/v1/events/:id                 # Get single event
PUT /api/v1/events/:id                 # Update event
DELETE /api/v1/events/:id              # Delete event
GET /api/v1/bookings/event/:eventId    # Event bookings
PUT /api/v1/bookings/:id               # Update booking status
```

#### Hotel Management
```javascript
GET /api/v1/rooms                      # List rooms
POST /api/v1/rooms                     # Create room
PUT /api/v1/rooms/:id                  # Update room
DELETE /api/v1/rooms/:id               # Delete room
GET /api/v1/rooms/available            # Check availability
POST /api/v1/rooms/book/:id            # Book room
GET /api/v1/rooms/bookings             # Manager bookings
GET /api/v1/packages                   # List packages
```

#### Search & Discovery
```javascript
GET /api/v1/search/tour-guides?location=&from=&to=
GET /api/v1/search/food-providers?location=
GET /api/v1/search/events?location=&from=&to=
GET /api/v1/search/hotels?location=&from=&to=
GET /api/v1/search/provider/:providerId
```

#### Booking Management
```javascript
POST /api/v1/bookings                  # Create booking
GET /api/v1/bookings/user/:userId      # User booking history
PUT /api/v1/bookings/:id               # Update booking
```

### Example API Usage

```javascript
// Login
const response = await apiClient.post('/api/v1/auth/login', {
  email: 'admin@tourvana.com',
  password: 'Admin@123'
});

// Get pending users
const users = await apiClient.get('/api/v1/admin/users/pending-verification');

// Approve provider
await apiClient.put('/api/v1/admin/users/verify/hotel_manager', {
  userId: '68b498fc89ba3bb1147072f8',
  approved: true
});

// Create event with image
const formData = new FormData();
formData.append('title', 'Concert Event');
formData.append('image', imageFile);
await apiClient.postFormData('/api/v1/events', formData);
```

## 🧪 Testing

### Run Tests
```bash
npm test          # Run unit tests
npm run test:ui   # Run tests with UI
```

### Test Structure
- Unit tests for critical components using React Testing Library
- Integration tests for authentication flows
- Component smoke tests

## 🚀 Deployment

### Build
```bash
npm run build
```

### Environment Variables
```env
VITE_API_BASE_URL=https://your-api-domain.com
```

### Nginx Configuration Example
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /var/www/tourvana;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8085;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Breakpoints**: 
  - `sm`: 640px+
  - `md`: 768px+
  - `lg`: 1024px+
  - `xl`: 1280px+

## ♿ Accessibility

- Semantic HTML elements
- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- Color contrast compliance

## 🔧 Development Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint errors
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Run linting and tests
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Email: support@tourvana.com
- Documentation: [Link to docs]
- Issues: [GitHub Issues]

## 🔄 Version History

- **v1.0.0**: Initial release with core features
  - Multi-role authentication
  - Admin dashboard
  - Event management
  - Hotel management
  - Customer booking system
  - Search and discovery