# Tourvana Frontend - Authentication System

A React-based frontend application for the Tourvana tourism platform with comprehensive authentication and multi-step provider registration.

## Features

### 🔐 Authentication System
- **Login/Signup** with form validation
- **Role-based registration** (Tourist, Tour Guide, Food Provider, Event Manager, Hotel Manager)
- **Multi-step forms** for service providers with role-specific fields
- **Forgot password** functionality
- **Protected routes** with authentication guards
- **JWT token management** with localStorage persistence
- **Context-based state management** for authentication

### 🚀 User Experience
- **Responsive design** with Tailwind CSS
- **Real-time form validation** with error handling
- **Loading states** and user feedback
- **Role-based dashboards** with quick actions
- **Progressive form filling** for complex registrations

### 🛡️ Security Features
- **Token-based authentication**
- **Protected route guards**
- **Form validation** on both client and server
- **Password visibility toggle**
- **Secure logout** with token cleanup

## Technology Stack

- **React 19** - UI Framework
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Styling framework
- **React Icons** - Icon library
- **Context API** - State management
- **Fetch API** - HTTP requests

## Project Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Header/
│   │   │   └── HeaderComponent.jsx
│   │   ├── Footer/
│   │   │   └── FooterComponent.jsx
│   │   ├── ProtectedRoute/
│   │   │   └── ProtectedRoute.jsx
│   │   └── MultiStepProviderForm/
│   │       └── MultiStepProviderForm.jsx
│   └── pages/
│       ├── Auth/
│       │   ├── SignInPage.jsx
│       │   ├── SignUpPage.jsx
│       │   └── ForgotPasswordPage.jsx
│       ├── Dashboard/
│       │   └── DashboardPage.jsx
│       ├── Home/
│       │   └── HomePage.jsx
│       └── About/
│           └── AboutPage.jsx
├── contexts/
│   └── AuthContext.jsx
├── services/
│   └── api.js
├── App.jsx
└── main.jsx
```

## Authentication Flow

### 1. User Registration
1. **Role Selection**: Users choose from 5 available roles
2. **Basic Information**: Name, email, password, contact number
3. **Provider Details** (if applicable): Multi-step form with role-specific fields
4. **Account Creation**: API call to register endpoint
5. **Auto-login**: Automatic login after successful registration

### 2. User Login
1. **Credentials Input**: Email and password validation
2. **API Authentication**: Login request to backend
3. **Token Storage**: JWT token saved to localStorage
4. **Redirect**: Navigate to dashboard after successful login

### 3. Multi-Step Provider Registration

#### Tour Guide Registration
- **Step 1**: Experience & Expertise (years, languages, specializations, bio)
- **Step 2**: Location & Availability (location, service areas, available days, rates)
- **Step 3**: Certifications & Documents (license, certifications, portfolio)

#### Food Provider Registration
- **Step 1**: Business Information (name, cuisine types, description, establishment year)
- **Step 2**: Location & Service Details (address, service type, delivery areas, hours)
- **Step 3**: Licenses & Certifications (business license, food safety, health permit)

#### Event Manager Registration
- **Step 1**: Professional Experience (company, experience, event types, portfolio)
- **Step 2**: Service Areas & Capacity (locations, max capacity, team size, equipment)
- **Step 3**: Business Details (registration, insurance, website, social media)

#### Hotel Manager Registration
- **Step 1**: Hotel Information (name, type, star rating, description)
- **Step 2**: Location & Facilities (address, room count, room types, amenities)
- **Step 3**: Registration & Licensing (tourism license, business registration, certificates)

## API Integration

### Authentication Endpoints
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/forgot-password` - Request password reset
- `GET /api/v1/auth/me` - Get current user profile

### Request/Response Format
```javascript
// Login Request
{
  "email": "user@example.com",
  "password": "password123"
}

// Registration Request
{
  "name": "John Doe",
  "email": "john@example.com", 
  "password": "password123",
  "role": "tour_guide",
  "contact_number": "+1234567890",
  "tour_guide": {
    "experience_years": 5,
    "languages": ["English", "Sinhala"],
    "specializations": ["Cultural tours", "Adventure tours"],
    // ... other role-specific fields
  }
}

// Success Response
{
  "success": true,
  "message": "Login successful",
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "tour_guide"
  }
}
```

## Usage

### Starting the Development Server
```bash
cd frontend
npm install
npm run dev
```

### Building for Production
```bash
npm run build
```

### Running Tests
```bash
npm run lint
```

## Component Usage Examples

### Using Authentication Context
```jsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }
  
  return <div>Welcome, {user.name}!</div>;
}
```

### Creating Protected Routes
```jsx
import ProtectedRoute from '../components/common/ProtectedRoute/ProtectedRoute';

<Route 
  path="/admin" 
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminPanel />
    </ProtectedRoute>
  } 
/>
```

### Making API Calls
```jsx
import apiService from '../services/api';

// Login
const response = await apiService.login({ email, password });

// Register
const response = await apiService.register(userData);

// Get current user
const user = await apiService.getCurrentUser();
```

## Configuration

### API Base URL
Update the API base URL in `/src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api/v1';
```

### Authentication Storage
The application uses localStorage for token persistence:
- `token`: JWT authentication token
- `user`: User profile information

## Error Handling

The application includes comprehensive error handling:
- **Form Validation**: Real-time field validation with error messages
- **API Errors**: Network and server error handling with user feedback
- **Authentication Errors**: Invalid credentials and session expiry handling
- **Loading States**: Visual feedback during async operations

## Security Considerations

- **Token Expiry**: Automatic logout on token expiration
- **Protected Routes**: Route-level authentication guards
- **Input Validation**: Client-side validation for all forms
- **Password Security**: Password visibility toggle and strength requirements
- **CSRF Protection**: Token-based requests to prevent CSRF attacks

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code structure and naming conventions
2. Add proper error handling for new features
3. Include form validation for user inputs
4. Test authentication flows thoroughly
5. Update documentation for new components or features

## License

This project is part of the Tourvana platform. All rights reserved.