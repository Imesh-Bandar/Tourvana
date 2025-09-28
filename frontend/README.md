# Tourvana Frontend

A comprehensive React frontend for the Tourvana tourism platform with authentication, user management, and role-based access control.

## Features

### Authentication System
- **Sign In/Sign Up**: Complete authentication flow with form validation
- **Role-based Registration**: Multi-step signup with role-specific fields for:
  - Tourists (nationality, interests, preferred language)
  - Tour Guides (experience level, bio, languages, license, hourly rate)
  - Food Providers (business name, cuisine types, license, delivery areas)
  - Event Managers (organization name, event categories, license)
  - Hotel Managers (hotel name, facilities, license)
- **Password Recovery**: Forgot password and reset password functionality
- **Protected Routes**: Role-based route protection and access control

### User Dashboard
- **Personal Dashboard**: Role-specific welcome messages and status information
- **Profile Management**: User profile display with verification status
- **Account Status**: Visual indicators for account verification status

### Admin Dashboard
- **User Management**: Complete CRUD operations for user management
- **Analytics Dashboard**: User statistics and role distribution
- **Pending Approvals**: Quick approval/rejection of service providers
- **Advanced Filtering**: Search, filter, and sort users by various criteria
- **Bulk Operations**: Bulk approval of multiple service providers

### UI/UX Features
- **Modern Design**: Clean, professional interface using Tailwind CSS
- **Responsive Layout**: Mobile-first responsive design
- **Loading States**: Proper loading indicators and error handling
- **Form Validation**: Client-side validation with user-friendly error messages
- **Interactive Elements**: Hover effects, transitions, and micro-interactions

## Technology Stack

- **React 19.1.1**: Latest React with hooks and context
- **React Router Dom 7.8.2**: Client-side routing with protected routes
- **Tailwind CSS 4.1.12**: Utility-first CSS framework
- **React Icons 5.5.0**: Comprehensive icon library
- **Vite 7.1.2**: Fast build tool and development server

## Project Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Header/
│   │   │   └── HeaderComponent.jsx
│   │   ├── Footer/
│   │   │   └── FooterComponent.jsx
│   │   └── ProtectedRoute.jsx
│   └── pages/
│       ├── Auth/
│       │   ├── SignInPage.jsx
│       │   ├── SignUpPage.jsx
│       │   ├── ForgotPasswordPage.jsx
│       │   └── ResetPasswordPage.jsx
│       ├── Dashboard/
│       │   └── Dashboard.jsx
│       ├── Admin/
│       │   ├── AdminDashboard.jsx
│       │   └── UserManagement.jsx
│       ├── Home/
│       │   └── HomePage.jsx
│       └── About/
│           └── AboutPage.jsx
├── contexts/
│   └── AuthContext.jsx
├── services/
│   └── api.js
├── App.jsx
├── main.jsx
└── index.css
```

## Key Components

### AuthContext
- Centralized authentication state management
- Login, logout, register, and password recovery functions
- Automatic token validation and user session management

### ProtectedRoute
- Route-level access control
- Role-based permissions (admin-only routes)
- Automatic redirects for unauthorized access

### SignUpPage
- Multi-step registration process
- Dynamic form fields based on selected role
- Comprehensive validation and error handling

### AdminDashboard
- Real-time user statistics
- Quick approval actions
- Recent activity overview

### UserManagement
- Advanced user table with sorting and filtering
- Pagination for large datasets
- Bulk operations and individual user actions

## API Integration

The frontend integrates with the backend API through:
- RESTful API calls using fetch
- JWT token-based authentication
- Automatic token refresh and error handling
- Centralized API service for consistent error handling

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

4. **Preview Production Build**:
   ```bash
   npm run preview
   ```

## Environment Configuration

The frontend expects the backend API to be running on `http://localhost:3000/api/v1`. Update the `API_BASE_URL` in `src/services/api.js` if your backend runs on a different URL.

## Authentication Flow

1. **Registration**: Users select their role and fill role-specific information
2. **Verification**: Service providers require admin approval (tourists are auto-verified)
3. **Login**: JWT token-based authentication with automatic session management
4. **Protected Access**: Role-based access to different parts of the application

## Admin Features

Administrators have access to:
- Complete user management system
- Approval/rejection of service provider applications
- User analytics and statistics
- Bulk operations for efficient management

## Mobile Responsiveness

The application is fully responsive with:
- Mobile-optimized navigation menu
- Touch-friendly interface elements
- Responsive tables and forms
- Optimized layouts for all screen sizes

## Security Features

- JWT token-based authentication
- Protected routes with role validation
- Secure password handling (hashed on backend)
- CSRF protection through proper token management
- Input validation and sanitization

This frontend provides a complete, production-ready interface for the Tourvana tourism platform with modern React patterns and best practices.