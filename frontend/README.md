# Tourvana Frontend

A modern React-based tourism platform with role-based authentication and management system.

## Features

### Authentication System
- **Multi-step Registration** with role selection stepper
- **Role-based Sign Up** for different user types:
  - Tourist
  - Tour Guide
  - Food Provider
  - Event Manager
  - Hotel Manager
  - Admin

### User Roles & Dashboards

#### Admin Dashboard
- User management with search and filtering
- Platform metrics (Total Users, Active Bookings, Revenue)
- Pending user verifications
- Approve/Reject service providers
- Report generation with date ranges

#### Tourist Profile
- Personal information management
- Nationality and language preferences
- Interest tags
- Booking history

#### Tour Guide Profile
- Professional bio and experience level
- Languages spoken
- Specializations
- Hourly rate pricing
- License verification documents

#### Food Provider Profile
- Business information
- Cuisine types
- Delivery areas
- Customer reviews and ratings
- Review management system

#### Event Manager Profile
- Organization details
- Event categories
- License information
- Event portfolio

#### Hotel Manager Profile
- Hotel information
- Facilities showcase
- License details
- Room management

## Tech Stack

- **React 19** - UI Framework
- **React Router DOM** - Navigation
- **Tailwind CSS 4** - Styling
- **Context API** - State Management
- **Fetch API** - HTTP Requests

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your API URL:
```
VITE_API_URL=http://localhost:3000/api/v1
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── RoleSelection.jsx
│   │   ├── BasicInfoForm.jsx
│   │   └── RoleDetailsForm.jsx
│   ├── common/
│   │   ├── Header/
│   │   └── Footer/
│   └── ProtectedRoute.jsx
├── context/
│   └── AuthContext.jsx
├── pages/
│   ├── Admin/
│   │   └── AdminDashboard.jsx
│   ├── Auth/
│   │   ├── SignInPage.jsx
│   │   └── SignUpPage.jsx
│   ├── Profile/
│   │   ├── TouristProfile.jsx
│   │   ├── TourGuideProfile.jsx
│   │   ├── FoodProviderProfile.jsx
│   │   ├── EventManagerProfile.jsx
│   │   └── HotelManagerProfile.jsx
│   ├── Home/
│   └── About/
├── services/
│   └── api.js
├── App.jsx
└── main.jsx
```

## API Integration

The application integrates with the Tourvana backend API. Key endpoints include:

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout user

### Admin
- `GET /admin/users` - Get all users
- `GET /admin/users/statistics` - Get user statistics
- `GET /admin/users/pending-verification` - Get pending verifications
- `PUT /admin/users/verify/:providerId` - Approve/reject provider

### Food Provider
- `GET /food-provider/menu/all` - Get menu items
- `POST /food-provider/menu/create` - Create menu item
- `PUT /food-provider/orders/update/:id` - Update order status

## Features by Role

### Tourist
- Browse tours, food, events, and hotels
- Book services
- Manage profile and preferences
- Leave reviews

### Service Providers (Tour Guide, Food Provider, Event Manager, Hotel Manager)
- Create and manage listings
- Receive bookings
- Manage availability
- View analytics
- Respond to reviews

### Admin
- User management
- Approve/reject service providers
- Platform analytics
- Report generation
- Content moderation

## Authentication Flow

1. User selects role during registration
2. Fills basic information (name, email, password)
3. Provides role-specific details (if not tourist)
4. Account created with appropriate verification status
5. Redirected to role-specific dashboard upon login

## Protected Routes

Routes are protected based on user roles:
- Public: Home, About, Sign In, Sign Up
- Admin-only: Admin Dashboard
- Role-specific: Each role has access to their own dashboard and profile

## Styling

The application uses Tailwind CSS for styling with a custom color scheme:
- Primary: Cyan/Teal (`#06B6D4`)
- Secondary: Orange (`#F97316`)
- Neutral: Gray scale

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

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

For support and questions, please contact the development team or open an issue on GitHub.