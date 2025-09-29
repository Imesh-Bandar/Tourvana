# Tovana Frontend Authentication System

This is the frontend authentication system for the Tovana travel platform, built with React and Tailwind CSS.

## Features

### Authentication Pages
- **Sign In Page** (`/signin`) - User login with email and password
- **Sign Up Page** (`/signup`) - Multi-step registration with role selection
- **Forgot Password Page** (`/forgot-password`) - Password reset functionality

### User Roles
The system supports 5 different user types with specific registration forms:

1. **Tourist** - Basic user role with nationality and interests
2. **Food Provider** - Business registration with cuisine type and delivery areas
3. **Hotel Manager** - Hotel registration with facilities and license info
4. **Event Manager** - Event organization registration with categories
5. **Tour Guide** - Professional guide registration with experience and verification documents

### Admin Dashboard
- **User Management** - View, filter, and manage all users
- **Approval System** - Approve/reject service provider registrations
- **Statistics** - User counts and role distribution
- **Filtering** - Filter users by role, status, and search terms

## Project Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Header/
│   │   │   └── HeaderComponent.jsx
│   │   ├── Footer/
│   │   │   └── FooterComponent.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── FileUpload.jsx
│   ├── pages/
│   │   ├── Auth/
│   │   │   ├── SignInPage.jsx
│   │   │   ├── SignUpPage.jsx
│   │   │   └── ForgotPasswordPage.jsx
│   │   ├── Admin/
│   │   │   └── AdminDashboard.jsx
│   │   ├── Home/
│   │   │   └── HomePage.jsx
│   │   └── About/
│   │       └── AboutPage.jsx
├── contexts/
│   └── AuthContext.jsx
├── services/
│   └── apiService.js
└── App.jsx
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Backend server running on port 8085

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Integration

The frontend connects to the backend API at `http://localhost:8085/api` with the following endpoints:

### Authentication Endpoints
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password/:token` - Reset password

### Admin Endpoints
- `GET /users` - Get all users (admin only)
- `PUT /users/approve/:userId` - Approve/reject user (admin only)

## Key Components

### AuthContext
Provides authentication state management across the application:
- User authentication status
- User data and role information
- Login/logout functions
- Password reset functionality

### ProtectedRoute
Route wrapper that requires authentication:
- Redirects unauthenticated users to login
- Supports admin-only routes
- Shows loading state during auth check

### FileUpload
Reusable component for file uploads:
- Supports multiple file types
- Progress indication
- Error handling
- Used for tour guide verification documents

## User Registration Flow

1. **Role Selection** - User chooses their role type
2. **Basic Information** - Name, email, password, contact number
3. **Role-Specific Details** - Additional fields based on selected role
4. **Verification** - File upload for tour guides
5. **Submission** - Data sent to backend for processing

## Admin Features

### User Management
- View all registered users
- Filter by role, status, or search terms
- View detailed user information
- Approve/reject service providers

### Statistics Dashboard
- Total user count
- Pending approvals count
- Approved users count
- Rejected users count
- Role distribution

## Styling

The application uses Tailwind CSS for styling with:
- Responsive design
- Clean, modern UI
- Consistent color scheme
- Form validation styling
- Loading states and animations

## Security Features

- JWT token-based authentication
- Protected routes
- Role-based access control
- Form validation
- Secure API communication

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Structure
- Functional components with hooks
- Context API for state management
- Service layer for API calls
- Reusable components
- Clean separation of concerns

## Backend Integration

The frontend expects the backend to be running on `http://localhost:8085` with the following user model structure:

```javascript
{
  name: String,
  email: String,
  password_hash: String,
  contact_number: String,
  primary_role: String, // 'tourist', 'food_provider', 'hotel_manager', 'event_manager', 'tour_guide', 'admin'
  verification_status: String, // 'pending', 'approved', 'rejected'
  roles: {
    tourist: { nationality, preferred_language, interests },
    food_provider: { business_name, description, cuisine_type, license_number, delivery_areas },
    hotel_manager: { hotel_name, description, license_number, facilities },
    event_manager: { organization_name, description, license_number, event_categories },
    tour_guide: { experience_level, bio, languages_spoken, license_number, specializations, hourly_rate, verification_documents }
  }
}
```

## Troubleshooting

### Common Issues
1. **CORS Errors** - Ensure backend CORS is configured for frontend URL
2. **API Connection** - Verify backend is running on port 8085
3. **Authentication** - Check JWT token storage and validation
4. **File Upload** - Ensure backend file upload endpoint is implemented

### Debug Mode
Enable console logging by setting `NODE_ENV=development` to see detailed API requests and responses.