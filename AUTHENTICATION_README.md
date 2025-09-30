# Tourvana Authentication System

A comprehensive authentication system for the Tourvana platform with role-based access control and stepper registration.

## Features

### 🔐 Authentication System
- **Stepper Registration**: Multi-step registration process with role selection
- **Role-Based Access Control**: Different user types with specific permissions
- **JWT Authentication**: Secure token-based authentication
- **Password Security**: Bcrypt hashing for password protection

### 👥 User Roles
- **Tourist**: Explore tours, food, events, and accommodations
- **Tour Guide**: Manage tours and bookings, showcase expertise
- **Food Provider**: Manage restaurant/food business with reviews
- **Event Manager**: Organize and manage events
- **Hotel Manager**: Manage hotel properties and facilities
- **Admin**: Full platform management and user approval

### 🎨 UI Components

#### Registration Flow
1. **Account Type Selection**: Choose user role with visual cards
2. **Basic Information**: Name, email, password with validation
3. **Role-Specific Details**: Customized forms based on selected role
4. **Review & Submit**: Final confirmation before account creation

#### Dashboard System
- **Role-Specific Navigation**: Dynamic menu based on user role
- **Admin Dashboard**: User management, metrics, and reports
- **Profile Management**: Role-specific profile pages
- **Responsive Design**: Mobile-friendly interface

## File Structure

```
frontend/src/
├── components/
│   ├── auth/
│   │   ├── StepperRegistration.jsx
│   │   ├── SignIn.jsx
│   │   └── ProtectedRoute.jsx
│   ├── dashboard/
│   │   └── AdminDashboard.jsx
│   ├── profiles/
│   │   ├── TouristProfile.jsx
│   │   ├── TourGuideProfile.jsx
│   │   ├── FoodProviderProfile.jsx
│   │   ├── HotelManagerProfile.jsx
│   │   └── EventManagerProfile.jsx
│   └── layout/
│       └── DashboardHeader.jsx
├── pages/
│   ├── dashboard/
│   │   ├── TouristDashboard.jsx
│   │   └── AdminDashboardPage.jsx
│   └── profiles/
│       └── ProfilePage.jsx
├── context/
│   └── AuthContext.jsx
└── utils/
    └── api.js
```

## User Registration Process

### Step 1: Role Selection
Users choose from available roles:
- 🧳 **Tourist**: Explore unique tours and experiences
- 🗺️ **Tour Guide**: Share expertise and guide travelers
- 🍽️ **Food Provider**: Offer authentic local cuisine
- 🎪 **Event Manager**: Create memorable events
- 🏨 **Hotel Manager**: Provide comfortable accommodations

### Step 2: Basic Information
- Full name with validation
- Email address (unique, validated)
- Contact number (optional)
- Password (minimum 6 characters)
- Password confirmation

### Step 3: Role-Specific Details

#### Tourist
- Nationality
- Preferred language
- Interests (hiking, photography, cuisine, etc.)

#### Tour Guide
- Experience level (Beginner/Intermediate/Expert)
- Bio and description
- Languages spoken
- License number
- Specializations
- Hourly rate

#### Food Provider
- Business name and description
- Cuisine types
- License number
- Delivery areas

#### Event Manager
- Organization name
- Description
- License number
- Event categories

#### Hotel Manager
- Hotel name and description
- License number
- Available facilities

### Step 4: Review & Submit
- Summary of all entered information
- Terms of service agreement
- Final submission

## Dashboard Features

### Admin Dashboard
- **Platform Metrics**: Total users, active bookings, revenue
- **User Management**: Approve/reject pending users
- **User Directory**: View all registered users
- **Report Generation**: Generate custom reports

### Role-Specific Dashboards
- **Dynamic Navigation**: Menu items based on user role
- **Profile Management**: Edit role-specific information
- **Quick Actions**: Role-appropriate shortcuts

## Profile Pages

### Tourist Profile
- Personal information management
- Nationality and language preferences
- Interest selection with visual tags
- Booking history

### Tour Guide Profile
- Professional bio and experience
- Language and specialization management
- Pricing information
- Verification documents display
- License information

### Food Provider Profile
- Business information
- Cuisine type management
- Customer reviews and ratings
- Delivery area configuration

### Hotel Manager Profile
- Hotel information and description
- Facilities management with icons
- License and certification details

### Event Manager Profile
- Organization details
- Event category management
- Service descriptions

## Authentication Flow

### Registration
```javascript
POST /api/auth/register
{
  "name": "User Name",
  "email": "user@example.com",
  "password_hash": "hashedPassword",
  "primary_role": "tourist",
  "roles": {
    "tourist": {
      "nationality": "American",
      "preferred_language": "English",
      "interests": ["Hiking", "Photography"]
    }
  }
}
```

### Login
```javascript
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "userPassword"
}

Response:
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "name": "User Name",
    "email": "user@example.com",
    "primary_role": "tourist"
  }
}
```

## Security Features

- **JWT Tokens**: Secure authentication with 24-hour expiration
- **Password Hashing**: Bcrypt with salt rounds
- **Role-Based Access**: Route protection based on user roles
- **Input Validation**: Frontend and backend validation
- **XSS Protection**: Sanitized inputs and outputs

## Responsive Design

- **Mobile-First**: Optimized for mobile devices
- **Tailwind CSS**: Utility-first styling
- **Responsive Grid**: Adaptive layouts
- **Touch-Friendly**: Large touch targets
- **Progressive Enhancement**: Works on all devices

## API Integration

### Axios Configuration
- Base URL configuration
- Request/Response interceptors
- Automatic token attachment
- Error handling

### Error Handling
- Network error recovery
- Token expiration handling
- User-friendly error messages
- Automatic logout on auth failure

## Getting Started

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Environment Setup**
   ```bash
   # Create .env file
   REACT_APP_API_URL=http://localhost:5000
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

## Dependencies

### Core
- React 19.1.1
- React Router DOM 7.8.2
- React Hook Form (form management)
- Axios (HTTP client)

### UI
- Tailwind CSS 4.1.12
- React Icons 5.5.0

### Development
- Vite 7.1.2
- ESLint 9.33.0

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Future Enhancements

- [ ] Email verification system
- [ ] Password reset functionality
- [ ] Social media authentication
- [ ] Two-factor authentication
- [ ] Advanced user permissions
- [ ] Audit logging
- [ ] Session management
- [ ] Remember me functionality

## Contributing

1. Follow the existing code structure
2. Use TypeScript for new components
3. Add proper error handling
4. Include responsive design
5. Test on multiple devices
6. Follow accessibility guidelines

## License

This project is part of the Tourvana platform. All rights reserved.