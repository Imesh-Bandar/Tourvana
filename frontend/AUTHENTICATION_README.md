# Tourvana Authentication System

This document describes the complete authentication system implemented for the Tourvana platform.

## Overview

The authentication system provides:
- User registration and login
- Role-based access control (6 different user roles)
- Password reset functionality
- Profile management
- Protected routes
- JWT token-based authentication

## User Roles

1. **Tourist** - Default role for travelers
2. **Tour Guide** - Professional tour guides
3. **Food Provider** - Food service businesses
4. **Event Manager** - Event organizers
5. **Hotel Manager** - Hotel accommodation managers
6. **Admin** - Platform administrators

## Features Implemented

### 1. Authentication Context (`src/contexts/AuthContext.jsx`)
- Global state management for authentication
- User login, registration, logout
- Profile updates
- Password reset functionality
- Loading and error states

### 2. API Service (`src/services/authAPI.js`)
- Centralized API calls for authentication
- Role-based helper functions
- Form validation helpers
- Error handling

### 3. Authentication Pages

#### Sign In Page (`src/components/pages/Auth/SignInPage.jsx`)
- Email and password login
- Form validation
- Remember me functionality
- Forgot password link
- Loading states

#### Sign Up Page (`src/components/pages/Auth/SignUpPage.jsx`)
- Multi-step registration form
- Role selection with visual cards
- Role-specific form fields
- Comprehensive validation
- Dynamic form based on selected role

#### Password Reset Pages
- **Forgot Password** (`src/components/pages/Auth/ForgotPasswordPage.jsx`)
- **Reset Password** (`src/components/pages/Auth/ResetPasswordPage.jsx`)

### 4. Protected Routes (`src/components/common/ProtectedRoute.jsx`)
- `ProtectedRoute` - Requires authentication
- `PublicRoute` - Redirects authenticated users
- Role-specific route components:
  - `AdminRoute`
  - `TourGuideRoute`
  - `FoodProviderRoute`
  - `EventManagerRoute`
  - `HotelManagerRoute`
  - `TouristRoute`
- `useRoleAccess` hook for role-based access control

### 5. Profile Management (`src/components/pages/Profile/ProfilePage.jsx`)
- View and edit user profile
- Role-specific information display
- Form validation
- Success/error messaging

### 6. Header Component (`src/components/common/Header/HeaderComponent.jsx`)
- Dynamic navigation based on user role
- User profile dropdown
- Authentication state display
- Mobile-responsive design

## API Endpoints

The system integrates with the following backend endpoints:

- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user
- `PUT /api/v1/auth/edit/profile` - Update user profile
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password/:token` - Reset password

## Environment Configuration

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8085/api/v1
VITE_APP_NAME=Tourvana
VITE_APP_VERSION=1.0.0
VITE_DEBUG=true
```

## Usage Examples

### Using Authentication Context

```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  if (isAuthenticated) {
    return <div>Welcome, {user.name}!</div>;
  }
  
  return <div>Please sign in</div>;
}
```

### Using Protected Routes

```jsx
import { ProtectedRoute, AdminRoute } from '../components/common/ProtectedRoute';

// Require authentication
<ProtectedRoute>
  <MyComponent />
</ProtectedRoute>

// Require admin role
<AdminRoute>
  <AdminPanel />
</AdminRoute>
```

### Using Role Access Hook

```jsx
import { useRoleAccess } from '../components/common/ProtectedRoute';

function MyComponent() {
  const { isAdmin, isTourGuide, hasAccess } = useRoleAccess(['admin', 'tour_guide']);
  
  if (isAdmin) {
    return <AdminContent />;
  }
  
  if (isTourGuide) {
    return <TourGuideContent />;
  }
  
  return <div>Access denied</div>;
}
```

## Form Validation

The system includes comprehensive form validation:

- **Email**: Valid email format
- **Password**: 8+ characters, uppercase, lowercase, number, special character
- **Name**: 2-100 characters
- **Phone**: Valid phone number format
- **Role-specific fields**: Required fields based on selected role

## Security Features

- JWT token-based authentication
- HTTP-only cookies for token storage
- Password hashing (handled by backend)
- CSRF protection
- Rate limiting (backend)
- Input validation and sanitization

## Error Handling

- Comprehensive error messages
- Loading states for all async operations
- Form validation with real-time feedback
- Network error handling
- User-friendly error displays

## Responsive Design

- Mobile-first approach
- Responsive forms and layouts
- Touch-friendly interface
- Adaptive navigation

## Testing the Authentication Flow

1. **Start the backend server** (port 8085)
2. **Start the frontend development server**:
   ```bash
   cd frontend
   npm run dev
   ```
3. **Test the flow**:
   - Visit `/signup` to create a new account
   - Select a role and fill in the required information
   - Complete registration
   - Test login/logout functionality
   - Test profile management
   - Test role-based navigation
   - Test password reset flow

## File Structure

```
frontend/src/
├── contexts/
│   └── AuthContext.jsx
├── services/
│   └── authAPI.js
├── components/
│   ├── common/
│   │   ├── Header/
│   │   │   └── HeaderComponent.jsx
│   │   └── ProtectedRoute.jsx
│   └── pages/
│       ├── Auth/
│       │   ├── SignInPage.jsx
│       │   ├── SignUpPage.jsx
│       │   ├── ForgotPasswordPage.jsx
│       │   └── ResetPasswordPage.jsx
│       └── Profile/
│           └── ProfilePage.jsx
└── App.jsx
```

## Dependencies

- React 19.1.1
- React Router DOM 7.8.2
- Tailwind CSS 4.1.12
- React Icons 5.5.0

## Next Steps

1. Add email verification functionality
2. Implement two-factor authentication
3. Add social login options
4. Create role-specific dashboards
5. Add user management for admins
6. Implement session management
7. Add audit logging
8. Create comprehensive test suite