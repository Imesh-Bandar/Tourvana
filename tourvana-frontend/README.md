# Tourvana Frontend

A modern React application for the Tourvana tourism platform with multi-role authentication and registration.

## Features

- **Multi-Role Authentication System**
  - Tourist registration (simple form)
  - Service provider registration with multi-step forms
    - Tour Guide
    - Food Provider
    - Hotel Manager
    - Event Manager
  
- **Authentication Features**
  - Login with email and password
  - Registration with role selection
  - Forgot password functionality
  - Protected routes
  - JWT token management
  - Persistent authentication

- **Modern UI/UX**
  - Responsive design with Tailwind CSS
  - Multi-step registration forms for providers
  - Form validation with React Hook Form and Yup
  - Toast notifications
  - Loading states and error handling

## Tech Stack

- **React 19** with TypeScript
- **React Router v7** for navigation
- **Tailwind CSS** for styling
- **React Hook Form** for form management
- **Yup** for validation
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Heroicons** for icons

## Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend API running on http://localhost:5000

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:5000/api/v1
PORT=3000
```

3. Start the development server:
```bash
npm start
```

The application will open at http://localhost:3000

## Project Structure

```
src/
├── components/
│   ├── auth/           # Authentication components
│   ├── common/         # Reusable components
│   └── forms/          # Form components for each role
├── contexts/           # React contexts (AuthContext)
├── services/           # API services
├── pages/              # Page components
├── types/              # TypeScript type definitions
├── hooks/              # Custom React hooks
└── utils/              # Utility functions
```

## Available Scripts

- `npm start` - Run the app in development mode
- `npm build` - Build the app for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (not recommended)

## API Integration

The frontend integrates with the Tourvana backend API. Key endpoints:

- **Authentication**
  - POST `/api/v1/auth/register` - Register new user
  - POST `/api/v1/auth/login` - Login user
  - POST `/api/v1/auth/logout` - Logout user
  - GET `/api/v1/auth/me` - Get current user
  - POST `/api/v1/auth/forgot-password` - Request password reset
  - POST `/api/v1/auth/reset-password/:token` - Reset password

## User Roles

1. **Tourist** - Can browse and book services
2. **Tour Guide** - Provides guided tours
3. **Food Provider** - Offers food services
4. **Hotel Manager** - Manages hotel properties
5. **Event Manager** - Organizes events

## Registration Flow

### Tourist Registration
- Single-step form with basic information

### Service Provider Registration
Multi-step forms with:
1. **Step 1**: Basic information (name, email, password, contact)
2. **Step 2**: Role-specific details
   - Tour Guide: Languages, specializations, experience, rates
   - Food Provider: Business info, cuisines, licenses
   - Hotel Manager: Property details, amenities, rooms
   - Event Manager: Company info, event types, equipment

## Authentication Flow

1. User registers with role selection
2. JWT token stored in localStorage
3. Token automatically added to API requests
4. Protected routes check authentication status
5. Auto-redirect to login on 401 responses

## Styling

The application uses Tailwind CSS for styling with:
- Responsive design
- Modern card-based layouts
- Consistent color scheme
- Smooth transitions and hover effects
- Professional form styling

## Error Handling

- Form validation with clear error messages
- API error handling with toast notifications
- Loading states for async operations
- Graceful fallbacks for network errors

## Security

- JWT token authentication
- Protected routes for authenticated users
- Role-based access control
- Secure password requirements
- XSS protection with React's built-in escaping

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is part of the Tourvana platform.