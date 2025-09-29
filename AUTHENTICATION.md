# Tourvana Authentication System

This document provides an overview of the comprehensive authentication system implemented for the Tourvana platform.

## Features

### 🔐 Core Authentication
- **User Registration** with role-based signup (Tourist, Tour Guide, Food Provider, Event Manager, Hotel Manager, Admin)
- **User Login** with email/password authentication
- **JWT Token Management** with secure HTTP-only cookies
- **Password Reset** via email with secure token-based reset
- **User Profile Management** with role-specific data
- **Session Management** with automatic token refresh

### 🛡️ Security Features
- **Password Hashing** using bcrypt with salt rounds
- **JWT Token Security** with configurable expiration
- **Rate Limiting** on authentication endpoints
- **Input Validation** with comprehensive form validation
- **CORS Protection** with configurable origins
- **Secure Cookies** with HttpOnly and SameSite attributes

### 👥 Role-Based Access Control (RBAC)
- **Multi-Role Support** with 6 distinct user roles
- **Protected Routes** with role-based navigation guards
- **Role-Specific Components** and dashboards
- **Permission Middleware** for API endpoints
- **Dynamic Navigation** based on user roles

### 📧 Email Integration
- **Password Reset Emails** with beautiful HTML templates
- **Email Verification** for new accounts
- **Password Change Notifications** for security
- **Welcome Emails** with role-specific content
- **Mailtrap Integration** for reliable email delivery

### 🎨 Modern UI/UX
- **Responsive Design** with Tailwind CSS
- **Multi-Step Registration** with role-specific forms
- **Loading States** and error handling
- **Form Validation** with real-time feedback
- **Beautiful Email Templates** with consistent branding

## Architecture

### Backend Structure
```
backend/src/
├── controller/auth/
│   ├── auth.controller.js          # Main auth aggregator
│   ├── registerLogin.controller.js # Registration and login logic
│   ├── user.controller.js          # User profile management
│   └── password.controller.js      # Password reset functionality
├── middleware/Auth/
│   └── Verfiytoken.js             # JWT verification and RBAC
├── models/Auth/
│   └── User.Model.js              # User schema with role support
├── routes/Auth/
│   └── UserRoute.js               # Authentication routes
├── mail/
│   └── email.js                   # Email service with templates
└── utils/
    └── validator.js               # Input validation middleware
```

### Frontend Structure
```
frontend/src/
├── components/
│   ├── pages/Auth/
│   │   ├── SignInPage.jsx         # Login component
│   │   ├── SignUpPage.jsx         # Multi-step registration
│   │   ├── ForgotPasswordPage.jsx # Password reset request
│   │   ├── ResetPasswordPage.jsx  # Password reset form
│   │   └── UnauthorizedPage.jsx   # Access denied page
│   ├── pages/Profile/
│   │   └── ProfilePage.jsx        # User profile management
│   └── common/
│       ├── ProtectedRoute.jsx     # Route guards
│       ├── LoadingSpinner.jsx     # Loading component
│       └── Header/
│           └── HeaderComponent.jsx # Auth-aware navigation
├── contexts/
│   └── AuthContext.jsx           # Global auth state management
└── services/
    └── authService.js            # API communication layer
```

## User Roles

### 1. Tourist
- **Purpose**: End users who book tours and experiences
- **Permissions**: View tours, make bookings, manage profile
- **Special Fields**: Nationality, preferred language, interests

### 2. Tour Guide
- **Purpose**: Professionals offering guided tours
- **Permissions**: Manage tours, view bookings, update availability
- **Special Fields**: Experience level, bio, languages, hourly rate
- **Approval Required**: Yes

### 3. Food Provider
- **Purpose**: Restaurants and food businesses
- **Permissions**: Manage menu, process orders, view reviews
- **Special Fields**: Business name, cuisine types, delivery areas
- **Approval Required**: Yes

### 4. Event Manager
- **Purpose**: Event organizers and planners
- **Permissions**: Create events, manage bookings, view analytics
- **Special Fields**: Organization name, event categories
- **Approval Required**: Yes

### 5. Hotel Manager
- **Purpose**: Hotel and accommodation providers
- **Permissions**: Manage rooms, handle reservations, update facilities
- **Special Fields**: Hotel name, facilities, room types
- **Approval Required**: Yes

### 6. Administrator
- **Purpose**: Platform administrators
- **Permissions**: Full system access, user management, approvals
- **Special Fields**: Admin level (basic/super)
- **Approval Required**: No

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user
- `PUT /api/v1/auth/edit/profile` - Update profile

### Password Management
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password/:token` - Reset password

### Debugging
- `GET /api/v1/auth/debug` - Debug user schema (development only)

## Environment Variables

```env
# Database
MONGO_URL=mongodb://localhost:27017/tourvana

# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-here
JWT_EXPIRE=24h

# Server Configuration
PORT=8085
NODE_ENV=development

# Frontend Configuration
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

# Email Configuration
MAILTRAP_TOKEN=your-mailtrap-token-here
MAILTRAP_ENDPOINT=https://send.api.mailtrap.io/
FROM_EMAIL=noreply@tourvana.com
FROM_NAME=Tourvana

# Security
COOKIE_SECRET=your-cookie-secret-key-here
```

## Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure environment variables
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. Database Setup
- Ensure MongoDB is running
- Database and collections will be created automatically

### 4. Email Setup (Optional)
- Sign up for Mailtrap account
- Configure MAILTRAP_TOKEN in environment variables
- Test email functionality with password reset

## Usage Examples

### Protected Routes
```jsx
import ProtectedRoute, { AdminRoute, TourGuideRoute } from './components/common/ProtectedRoute';

// General protected route
<Route path="/profile" element={
  <ProtectedRoute>
    <ProfilePage />
  </ProtectedRoute>
} />

// Admin-only route
<Route path="/admin" element={
  <AdminRoute>
    <AdminDashboard />
  </AdminRoute>
} />

// Tour guide route
<Route path="/guide-dashboard" element={
  <TourGuideRoute>
    <GuideDashboard />
  </TourGuideRoute>
} />
```

### Using Auth Context
```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout, hasRole } = useAuth();
  
  if (!isAuthenticated) {
    return <LoginPrompt />;
  }
  
  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      {hasRole('admin') && <AdminControls />}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### API Service Usage
```jsx
import authService from '../services/authService';

// Login
try {
  const response = await authService.login({ email, password });
  console.log('Login successful:', response.user);
} catch (error) {
  console.error('Login failed:', error.message);
}

// Register
try {
  const userData = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass123!',
    role: 'tourist',
    tourist: {
      nationality: 'American',
      interests: ['Adventure', 'Culture']
    }
  };
  const response = await authService.register(userData);
} catch (error) {
  console.error('Registration failed:', error.message);
}
```

## Security Considerations

### Password Requirements
- Minimum 8 characters
- Must contain uppercase and lowercase letters
- Must contain at least one number
- Must contain at least one special character

### Token Management
- JWT tokens expire in 24 hours
- Tokens are stored in HTTP-only cookies
- Automatic token refresh on API calls
- Secure token validation on all protected routes

### Data Protection
- Passwords are hashed with bcrypt
- Sensitive user data is excluded from API responses
- CORS protection prevents unauthorized access
- Rate limiting prevents brute force attacks

## Testing

### Manual Testing Checklist
- [ ] User registration with different roles
- [ ] User login with valid/invalid credentials
- [ ] Password reset flow via email
- [ ] Profile updates and validation
- [ ] Protected route access control
- [ ] Role-based navigation
- [ ] Token expiration handling
- [ ] Error handling and user feedback

### Automated Testing
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Troubleshooting

### Common Issues

1. **Email not sending**
   - Check Mailtrap configuration
   - Verify environment variables
   - Check network connectivity

2. **Token validation errors**
   - Verify JWT_SECRET consistency
   - Check token expiration settings
   - Clear browser cookies and localStorage

3. **CORS issues**
   - Verify CORS_ORIGIN configuration
   - Check frontend/backend URL consistency
   - Ensure credentials: true in CORS config

4. **Database connection errors**
   - Verify MongoDB is running
   - Check MONGO_URL configuration
   - Ensure database permissions

## Contributing

When contributing to the authentication system:

1. Follow the existing code structure
2. Add proper error handling
3. Include input validation
4. Write comprehensive tests
5. Update documentation
6. Follow security best practices

## Support

For questions or issues related to the authentication system:
- Check the troubleshooting section
- Review the API documentation
- Contact the development team
- Create an issue in the project repository

---

**Last Updated**: December 2024
**Version**: 1.0.0
**Maintainer**: Tourvana Development Team