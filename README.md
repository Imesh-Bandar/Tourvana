# Tourvana - Tourism Management System

A comprehensive tourism management system with authentication and admin dashboard functionality.

## Features

### Authentication System
- User registration with role-based signup (Tourist, Tour Guide, Food Provider, Event Manager, Hotel Manager)
- Secure login/logout functionality
- JWT-based authentication with HTTP-only cookies
- Password reset functionality
- Email verification system

### Admin Dashboard
- **Dashboard Overview**: Statistics and user distribution charts
- **User Management**: View, search, and filter all users by role
- **Pending Approvals**: Review and approve/reject service provider applications
- **Role-based Access Control**: Admin-only routes and functionality

### User Roles
- **Admin**: Full system access, user management, approvals
- **Tourist**: Basic user functionality
- **Tour Guide**: Service provider with approval workflow
- **Food Provider**: Business account with approval workflow
- **Event Manager**: Event management with approval workflow
- **Hotel Manager**: Hotel management with approval workflow

## Technology Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- bcrypt for password hashing
- Express rate limiting
- CORS and Helmet for security
- Mailtrap for email services

### Frontend
- React 19 with Vite
- React Router DOM for routing
- Tailwind CSS for styling
- Context API for state management
- Responsive design

## Project Structure

```
tourvana/
├── backend/
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controller/     # Route controllers
│   │   ├── middleware/     # Authentication middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utilities and validators
│   │   └── mail/           # Email templates and config
│   ├── server.js           # Main server file
│   └── create-admin.js     # Admin user creation script
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context providers
│   │   └── main.jsx        # App entry point
│   └── package.json
└── package.json            # Root package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tourvana
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install frontend dependencies
   cd frontend
   npm install
   cd ..
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/tourvana
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key-here
   
   # Server
   PORT=8085
   CORS_ORIGIN=http://localhost:5173
   
   # Email (Mailtrap configuration)
   MAILTRAP_TOKEN=your-mailtrap-token
   MAILTRAP_ENDPOINT=https://send.api.mailtrap.io/
   ```

4. **Create Admin User**
   ```bash
   npm run create-admin
   ```
   This creates an admin user with:
   - Email: `admin@tourvana.com`
   - Password: `admin123`

5. **Start the Development Servers**
   ```bash
   # Start both backend and frontend
   npm run start:all
   
   # Or start individually:
   # Backend only
   npm run dev
   
   # Frontend only (in another terminal)
   cd frontend
   npm run dev
   ```

### Access Points

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8085
- **Admin Dashboard**: http://localhost:5173/admin/dashboard (after admin login)

## API Endpoints

### Authentication Routes (`/api/v1/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /me` - Get current user profile
- `POST /forgot-password` - Request password reset
- `POST /reset-password/:token` - Reset password

### Admin Routes (`/api/v1/admin/users`)
- `GET /` - Get all users (admin only)
- `GET /role-count` - Get user count by roles
- `GET /pending-verification` - Get pending approvals
- `PUT /approve/:providerId` - Approve/reject service provider

## Usage Guide

### For Regular Users
1. **Registration**: Visit `/signup` to create an account
2. **Login**: Use `/signin` to access your account
3. **Profile**: Access profile management through the header menu

### For Admins
1. **Login**: Use the admin credentials to sign in
2. **Dashboard**: Access comprehensive statistics and user overview
3. **User Management**: View, search, and manage all system users
4. **Approvals**: Review and process service provider applications

### Service Provider Approval Workflow
1. Service providers register with their specific role
2. Applications appear in the admin "Pending Approvals" section
3. Admins can review application details and approve/reject
4. Approved providers gain full access to their role-specific features

## Security Features

- **Rate Limiting**: API endpoints are protected against abuse
- **JWT Tokens**: Secure authentication with HTTP-only cookies
- **Password Hashing**: bcrypt with salt rounds
- **CORS Protection**: Configured for specific origins
- **Helmet Security**: Security headers for Express
- **Input Validation**: Server-side validation for all inputs
- **Role-based Access**: Middleware for route protection

## Development

### Available Scripts

```bash
# Development
npm run dev              # Start backend in development mode
npm run start:all        # Start both backend and frontend
npm run create-admin     # Create admin user

# Frontend (in frontend/ directory)
npm run dev              # Start frontend development server
npm run build            # Build for production
npm run preview          # Preview production build
```

### Adding New Features

1. **Backend**: Add routes in `backend/src/routes/`, controllers in `backend/src/controller/`
2. **Frontend**: Add components in `frontend/src/components/`
3. **Authentication**: Use the existing auth context and middleware
4. **Styling**: Use Tailwind CSS classes for consistent design

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.