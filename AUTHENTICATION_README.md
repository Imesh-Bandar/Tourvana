# Tourvana Authentication System

This document provides a comprehensive overview of the authentication system implemented in Tourvana, a full-stack travel platform.

## 🏗️ Architecture Overview

The authentication system is built with:
- **Backend**: Node.js with Express.js
- **Frontend**: React with Context API
- **Database**: MongoDB with Mongoose
- **Email Service**: Mailtrap
- **Security**: JWT tokens, bcrypt hashing, HTTP-only cookies

## 🔐 Features

### Core Authentication
- ✅ User Registration with role-based signup
- ✅ Email/Password Login
- ✅ JWT Token-based authentication
- ✅ Secure logout with cookie clearing
- ✅ Password hashing with bcrypt

### Email System
- ✅ Email verification for new accounts
- ✅ Password reset via email
- ✅ Welcome emails after verification
- ✅ Resend verification emails
- ✅ Professional HTML email templates

### Role-Based Access Control (RBAC)
- ✅ Multiple user roles: Tourist, Tour Guide, Food Provider, Event Manager, Hotel Manager, Admin
- ✅ Role-specific registration flows
- ✅ Protected routes based on roles
- ✅ Middleware for role verification
- ✅ Approval system for business roles

### Security Features
- ✅ HTTP-only cookies for token storage
- ✅ Password strength validation
- ✅ Rate limiting on auth endpoints
- ✅ CORS configuration
- ✅ Helmet for security headers
- ✅ Token expiration and refresh

### Frontend Features
- ✅ React Context for global auth state
- ✅ Protected route components
- ✅ Role-based navigation
- ✅ Form validation with react-hook-form
- ✅ Toast notifications
- ✅ Loading states and error handling
- ✅ Responsive design with Tailwind CSS

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── DBConnection.js
│   ├── controller/
│   │   └── auth/
│   │       ├── auth.controller.js
│   │       ├── registerLogin.controller.js
│   │       ├── user.controller.js
│   │       └── password.controller.js
│   ├── middleware/
│   │   └── Auth/
│   │       └── Verfiytoken.js
│   ├── models/
│   │   └── Auth/
│   │       └── User.Model.js
│   ├── routes/
│   │   └── Auth/
│   │       └── UserRoute.js
│   ├── utils/
│   │   └── validator.js
│   └── mail/
│       ├── email.js
│       ├── mailTemplate.js
│       └── mailtrap.config.js

frontend/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   └── pages/
│   │       ├── Auth/
│   │       │   ├── SignInPage.jsx
│   │       │   └── SignUpPage.jsx
│   │       └── Dashboard/
│   │           └── DashboardPage.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx
│   └── utils/
│       ├── api.js
│       └── auth.js
```

## 🚀 Getting Started

### Environment Setup

1. **Backend Environment** (`.env`):
```env
# Database
MONGO_URL=mongodb://localhost:27017/tourvana

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# Server
PORT=8085
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Email (Mailtrap)
MAILTRAP_TOKEN=your_mailtrap_token
MAILTRAP_ENDPOINT=https://send.api.mailtrap.io/

# URLs
FRONTEND_URL=http://localhost:5173
```

2. **Frontend Environment** (`frontend/.env`):
```env
VITE_API_BASE_URL=http://localhost:8085/api/v1
VITE_NODE_ENV=development
```

### Installation

1. **Install Backend Dependencies**:
```bash
npm install
```

2. **Install Frontend Dependencies**:
```bash
cd frontend
npm install
```

3. **Start Development Servers**:
```bash
# Backend (from root)
npm run dev

# Frontend (from frontend directory)
npm run dev
```

## 🔑 User Roles

### Tourist (Default)
- Auto-verified upon registration
- Can browse and book services
- Basic user privileges

### Tour Guide
- Requires approval
- Can create and manage tours
- Profile with experience level, bio, languages

### Food Provider
- Requires approval
- Can manage food menus and orders
- Business profile with cuisine types

### Event Manager
- Requires approval
- Can create and manage events
- Organization profile with event categories

### Hotel Manager
- Requires approval
- Can manage hotel rooms and bookings
- Hotel profile with facilities

### Admin
- Full system access
- Can approve/reject business accounts
- User management capabilities

## 📧 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user
- `PUT /api/v1/auth/edit/profile` - Update profile

### Password Management
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password/:token` - Reset password

### Email Verification
- `GET /api/v1/auth/verify-email/:token` - Verify email
- `POST /api/v1/auth/resend-verification` - Resend verification email

## 🛡️ Security Measures

### Password Security
- Minimum 8 characters
- Must include uppercase, lowercase, number, and special character
- Hashed with bcrypt (salt rounds: 10)

### Token Security
- JWT tokens with 24-hour expiration
- HTTP-only cookies for token storage
- Secure flag in production
- SameSite: strict

### Rate Limiting
- 60 requests per 15 minutes for auth endpoints
- IP-based limiting

### Input Validation
- Express-validator for request validation
- Sanitization of user inputs
- Email format validation
- Phone number format validation

## 🎨 Frontend Components

### AuthContext
Provides global authentication state management:
```javascript
const { 
  user, 
  isAuthenticated, 
  loading, 
  login, 
  register, 
  logout 
} = useAuth();
```

### ProtectedRoute
Wraps components that require authentication:
```javascript
<ProtectedRoute requiredRoles={['admin', 'tour_guide']}>
  <AdminDashboard />
</ProtectedRoute>
```

### Form Components
- SignInPage: Email/password login with validation
- SignUpPage: Multi-step registration with role selection
- Role-specific form fields based on selected role

## 📱 Responsive Design

The authentication UI is fully responsive with:
- Mobile-first design approach
- Tailwind CSS for styling
- Responsive navigation with mobile menu
- Touch-friendly form inputs
- Optimized for all screen sizes

## 🔄 State Management

### Authentication Flow
1. User submits login/register form
2. Frontend sends request to backend API
3. Backend validates credentials/data
4. JWT token generated and sent as HTTP-only cookie
5. User data stored in localStorage
6. AuthContext updates global state
7. UI updates to show authenticated state

### Error Handling
- Toast notifications for user feedback
- Form validation errors
- API error responses
- Network error handling
- Loading states during requests

## 🧪 Testing the System

### Manual Testing Steps

1. **Registration Flow**:
   - Visit `/signup`
   - Fill out registration form
   - Select different roles to test role-specific fields
   - Submit and verify email is sent (check Mailtrap)

2. **Login Flow**:
   - Visit `/signin`
   - Use registered credentials
   - Verify redirect to dashboard
   - Check user data in dashboard

3. **Protected Routes**:
   - Try accessing `/dashboard` without login
   - Verify redirect to signin page
   - Login and access should work

4. **Role-Based Access**:
   - Create users with different roles
   - Test role-specific navigation items
   - Try accessing role-restricted pages

5. **Password Reset**:
   - Use "Forgot Password" link
   - Check email in Mailtrap
   - Follow reset link and change password

## 🚨 Troubleshooting

### Common Issues

1. **Email Not Sending**:
   - Check Mailtrap configuration
   - Verify environment variables
   - Check console logs for errors

2. **Login Issues**:
   - Verify database connection
   - Check password hashing
   - Ensure JWT_SECRET is set

3. **CORS Errors**:
   - Verify CORS_ORIGIN matches frontend URL
   - Check credentials: true in CORS config

4. **Token Issues**:
   - Clear browser cookies
   - Check token expiration
   - Verify JWT_SECRET consistency

### Debug Tips
- Check browser Network tab for API calls
- Monitor backend console for errors
- Use MongoDB Compass to inspect user data
- Test API endpoints with Postman

## 🔮 Future Enhancements

### Planned Features
- [ ] OAuth integration (Google, Facebook)
- [ ] Two-factor authentication (2FA)
- [ ] Session management with refresh tokens
- [ ] Account lockout after failed attempts
- [ ] Password history tracking
- [ ] Advanced user permissions system
- [ ] Audit logs for security events
- [ ] Mobile app authentication
- [ ] Single Sign-On (SSO) support

### Performance Optimizations
- [ ] Redis for session storage
- [ ] Token blacklisting
- [ ] Database indexing optimization
- [ ] API response caching
- [ ] Image optimization for profiles

## 📄 License

This authentication system is part of the Tourvana project and follows the same licensing terms.

## 🤝 Contributing

When contributing to the authentication system:
1. Follow existing code patterns
2. Add proper error handling
3. Include input validation
4. Write comprehensive tests
5. Update documentation
6. Consider security implications

---

**Note**: This is a development setup. For production deployment, ensure all security configurations are properly set, use HTTPS, and follow security best practices.