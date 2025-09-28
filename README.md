# Tovana Frontend

A comprehensive React frontend application for Tovana, featuring authentication, role-based signup, and admin user management.

## Features

### Authentication System
- **Login Page**: Clean login form with email and password fields
- **Signup Page**: Role-based registration with different user types
- **Forgot Password**: Password reset functionality with email verification

### Role-Based Signup
The signup system supports multiple user roles with specific input requirements:

1. **Tourist**: Basic user registration
2. **Food Provider**: Restaurant/food service providers with business details
3. **Hotel Manager**: Hotel/resort managers with capacity and amenities
4. **Event Provider**: Event venue managers with event types
5. **Tour Guide**: Tour operators with specialties and tour types

### Provider-Specific Inputs
Each provider role includes comprehensive business information:
- Business name and type
- License number and address
- Contact information (phone, website)
- Specialties and services
- Business description
- Capacity (for hotels)

### Admin Dashboard
- **User Management**: View, filter, and manage all users
- **Role Management**: See user roles and permissions
- **Status Control**: Activate/deactivate users
- **Detailed Views**: Complete user and business information
- **Search & Filter**: Find users by name, email, role, or status

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App

## Usage

### Testing the Application

1. **Signup Flow**:
   - Navigate to `/signup`
   - Select a role (Tourist, Food Provider, Hotel Manager, Event Provider, or Tour Guide)
   - Fill in the required information
   - For provider roles, complete the additional business information

2. **Login**:
   - Use any email and password to login
   - Emails containing "admin" will be granted admin access

3. **Admin Dashboard**:
   - Login with an admin account
   - Navigate to `/admin` to access the user management dashboard
   - View, filter, and manage users

### Demo Data

The application includes mock data for demonstration:
- Sample users with different roles
- Provider business information
- Various user statuses (active, inactive, pending)

## Project Structure

```
src/
├── components/
│   ├── AdminDashboard.js    # Admin user management interface
│   ├── ForgotPassword.js    # Password reset component
│   ├── Header.js            # Navigation header
│   ├── Login.js             # Login form
│   └── Signup.js            # Role-based signup form
├── App.js                   # Main application component
├── index.js                 # Application entry point
└── index.css                # Global styles
```

## Key Features Implemented

### Role-Based Registration
- Dynamic form fields based on selected role
- Provider-specific business information collection
- Specialty selection for different provider types
- Validation for required fields

### Admin User Management
- Comprehensive user listing with search and filters
- User status management (active/inactive/pending)
- Detailed user information modal
- Business information display for providers
- User deletion (with admin protection)

### Responsive Design
- Mobile-friendly interface
- Clean, modern UI matching the provided design
- Consistent styling across all components
- Professional color scheme and typography

## Future Enhancements

- API integration for real data
- User profile management
- Email verification system
- Advanced admin features (bulk actions, user analytics)
- Role-based permissions and access control
- Real-time notifications

## Technologies Used

- React 18
- React Router DOM
- CSS3 with modern styling
- JavaScript ES6+
- Responsive design principles