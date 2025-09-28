# User Management System - React Frontend

A modern, responsive React application for user authentication and management with role-based access control.

## Features

### Authentication System
- **Login** with email/password
- **Multiple Provider Support** (Tovana, Google, Facebook, Microsoft for login)
- **Sign Up** with comprehensive provider options:
  - Standard user registration
  - Event Provider registration with specific fields
  - Hotel Provider registration with specific fields  
  - Other Provider registration with custom fields
- **Forgot Password** functionality with email reset
- JWT-based authentication
- Protected routes based on user roles

### Admin Dashboard
- **User Management**
  - View all users in a paginated table
  - Search and filter users by role, status, and provider
  - Create new users with role assignment
  - Edit existing user information
  - View detailed user profiles
  - Activate/deactivate user accounts
  - Bulk operations (delete multiple users)
  - Export user data to CSV
  
- **Statistics Dashboard**
  - Total users count with growth metrics
  - Active vs inactive users breakdown
  - New user statistics (daily, weekly, monthly)
  - Users distribution by role
  - Users distribution by provider type
  - Recent activity feed

### User Dashboard
- View and edit personal profile
- Change password functionality
- View provider-specific information
- Activity history
- Responsive design for all screen sizes

## Tech Stack

- **React 18** - Frontend framework
- **React Router v6** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Icons** - Icon library
- **React Toastify** - Toast notifications
- **Context API** - State management

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd user-management-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Update the `.env` file with your API URL:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode
```bash
npm start
```
The application will run on [http://localhost:3000](http://localhost:3000)

### Production Build
```bash
npm run build
```
This creates an optimized production build in the `build` folder.

## Project Structure

```
src/
├── components/
│   ├── admin/
│   │   ├── AdminDashboard.js    # Main admin dashboard layout
│   │   ├── UserManagement.js    # User management table and operations
│   │   ├── UserModal.js         # Modal for creating/editing users
│   │   └── Statistics.js        # Statistics dashboard
│   ├── auth/
│   │   ├── Login.js             # Login component with provider tabs
│   │   ├── Signup.js            # Registration with provider options
│   │   └── ForgotPassword.js    # Password reset component
│   ├── common/
│   │   └── ProtectedRoute.js    # Route protection component
│   └── user/
│       └── UserDashboard.js     # Regular user dashboard
├── context/
│   └── AuthContext.js           # Authentication context and hooks
├── services/
│   └── api.js                   # Axios instance and interceptors
├── App.js                       # Main app component with routing
└── index.js                     # Application entry point
```

## API Integration

The frontend expects the following API endpoints:

### Authentication
- `POST /auth/login` - Standard login
- `POST /auth/provider-login` - Provider-based login
- `POST /auth/signup` - User registration
- `POST /auth/forgot-password` - Password reset request
- `GET /auth/me` - Get current user

### User Management (Admin)
- `GET /admin/users` - Get all users
- `POST /admin/users` - Create new user
- `PUT /admin/users/:id` - Update user
- `DELETE /admin/users/:id` - Delete user
- `PATCH /admin/users/:id/status` - Toggle user status
- `POST /admin/users/bulk-delete` - Delete multiple users
- `GET /admin/users/export` - Export users to CSV
- `GET /admin/statistics` - Get dashboard statistics

### User Profile
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update profile
- `PUT /user/password` - Change password

## Provider Types

The system supports multiple provider types with specific fields:

### Event Provider
- Event Type (Conference, Wedding, Concert, Other)
- Maximum Capacity
- Year Established

### Hotel Provider
- Hotel Name
- Star Rating (1-5)
- Number of Rooms

### Other Provider
- Business Type
- Description

## Security Features

- JWT token storage in localStorage
- Automatic token injection in API requests
- Protected routes based on user roles
- Session timeout handling
- Password strength validation
- Form validation and sanitization

## Responsive Design

The application is fully responsive and works on:
- Desktop (1920px and above)
- Laptop (1024px - 1919px)
- Tablet (768px - 1023px)
- Mobile (320px - 767px)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@tovana.com or open an issue in the repository.