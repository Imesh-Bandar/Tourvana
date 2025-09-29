# Authentication System Documentation

## Overview
This frontend authentication system provides complete user authentication and authorization features including signin, signup, forgot password, and admin dashboard functionality.

## Features Implemented

### 1. Authentication Pages
- **Sign In Page** (`/signin`) - User login with email and password
- **Sign Up Page** (`/signup`) - User registration with role-specific forms
- **Forgot Password** (`/forgot-password`) - Password reset via email

### 2. User Roles
The system supports 6 different user roles:
- **Tourist** (default role)
- **Food Provider**
- **Tour Guide**
- **Hotel Manager**
- **Event Manager**
- **Admin**

### 3. Role-Specific Registration Forms

#### Tourist Registration
```json
{
  "nationality": "Sri Lankan",
  "preferred_language": "Sinhala",
  "interests": ["beaches", "wildlife", "culture"]
}
```

#### Food Provider Registration
```json
{
  "business_name": "Curry House",
  "description": "Authentic Sri Lankan curry meals",
  "cuisine_type": ["Sri Lankan", "Indian"],
  "license_number": "FP-2025-101",
  "delivery_areas": ["Colombo", "Galle"]
}
```

#### Tour Guide Registration
```json
{
  "experience_level": "expert",
  "bio": "Passionate guide with 10 years of experience",
  "languages_spoken": ["English", "Sinhala", "Tamil"],
  "license_number": "TG-2025-001",
  "specializations": ["wildlife tours", "cultural tours"],
  "hourly_rate": 20,
  "verification_documents": [files] // File upload support
}
```

#### Hotel Manager Registration
```json
{
  "hotel_name": "Grand Hotel",
  "description": "Luxury 5-star hotel in Nuwara Eliya",
  "license_number": "HM-2025-333",
  "facilities": ["pool", "spa", "restaurant", "conference hall"]
}
```

#### Event Manager Registration
```json
{
  "organization_name": "EventPro Lanka",
  "description": "Leading event organizers in Colombo",
  "license_number": "EM-2025-222",
  "event_categories": ["weddings", "corporate events"]
}
```

### 4. Admin Dashboard Features
The admin dashboard (`/admin/dashboard`) provides:
- **User Statistics** - Total users, pending approvals, approved users, active today
- **User Filtering** - Filter by status (pending/approved/rejected), role, and search
- **User Management** - Approve, reject, or delete users
- **Real-time Updates** - Live updates when user status changes

### 5. Protected Routes
- Routes are protected based on authentication status
- Role-based access control for admin routes
- Automatic redirection to signin page for unauthorized access

## API Integration

The frontend connects to the backend API at `http://localhost:8085/api`

### Authentication Endpoints Used:
- `POST /auth/login` - User login
- `POST /auth/register` - User registration (supports multipart/form-data for file uploads)
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password` - Reset password with token

### Admin Endpoints Used:
- `GET /auth/users` - Get all users with filters
- `GET /auth/users/stats` - Get user statistics
- `PUT /auth/users/:userId/approve` - Approve user
- `PUT /auth/users/:userId/reject` - Reject user
- `DELETE /auth/users/:userId` - Delete user

## Installation & Setup

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Start the Development Server**
```bash
npm run dev
```

3. **Ensure Backend is Running**
Make sure your backend server is running on port 8085.

## Usage

### For Users:
1. Navigate to `/signup` to create a new account
2. Select your role and fill in the required information
3. Submit the form to register
4. Navigate to `/signin` to login
5. After login, you'll be redirected to:
   - `/dashboard` for regular users
   - `/admin/dashboard` for admin users

### For Admins:
1. Login with admin credentials
2. Access the admin dashboard at `/admin/dashboard`
3. View user statistics
4. Filter users by status or role
5. Approve/reject pending user registrations
6. Delete users if necessary

## Security Features
- JWT token-based authentication
- Protected routes with role-based access control
- Form validation with Yup schema
- Secure password requirements (min 8 chars, uppercase, lowercase, number, special char)
- Automatic token removal on 401 responses
- XSS protection through React's built-in escaping

## Technologies Used
- **React** - UI framework
- **React Router** - Routing
- **React Hook Form** - Form handling
- **Yup** - Form validation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Toastify** - Notifications

## File Structure
```
frontend/src/
├── services/
│   ├── api.js              # Axios instance configuration
│   ├── authService.js      # Authentication services
│   └── userService.js      # User management services
├── contexts/
│   └── AuthContext.jsx     # Authentication context provider
├── components/
│   ├── common/
│   │   └── ProtectedRoute.jsx  # Protected route component
│   └── pages/
│       ├── Auth/
│       │   ├── SignInPage.jsx
│       │   ├── SignUpPage.jsx
│       │   ├── ForgotPasswordPage.jsx
│       │   └── forms/          # Role-specific form components
│       │       ├── TouristForm.jsx
│       │       ├── FoodProviderForm.jsx
│       │       ├── TourGuideForm.jsx
│       │       ├── HotelManagerForm.jsx
│       │       └── EventManagerForm.jsx
│       ├── Admin/
│       │   ├── AdminDashboard.jsx
│       │   └── components/
│       │       ├── UserStats.jsx
│       │       ├── FilterPanel.jsx
│       │       └── UserTable.jsx
│       └── Dashboard/
│           └── UserDashboard.jsx
```

## Testing the System

### Test User Registration:
1. Go to `/signup`
2. Fill in basic information
3. Select a role (Tourist, Food Provider, etc.)
4. Fill in role-specific information
5. Submit the form

### Test Admin Features:
1. Login as an admin user
2. Go to `/admin/dashboard`
3. Try filtering users by status or role
4. Approve/reject pending users
5. Check user statistics update in real-time

## Notes
- File uploads are only available for Tour Guide role (verification documents)
- The backend must be configured to handle multipart/form-data for file uploads
- Ensure CORS is properly configured on the backend to allow requests from the frontend origin