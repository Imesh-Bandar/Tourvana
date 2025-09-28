# Tovana Frontend

A React-based frontend application for the Tovana tourism platform, featuring multi-step user registration with role-specific forms and comprehensive authentication.

## Features

- **Multi-step Registration**: Role-based signup with different forms for each user type
- **Authentication**: Login, logout, forgot password, and password reset
- **Role Support**: Tourist, Food Provider, Hotel Manager, Event Provider, Tour Guide
- **Responsive Design**: Mobile-first approach with modern UI/UX
- **Form Validation**: Client-side validation using React Hook Form and Yup
- **State Management**: Context-based authentication state management

## User Roles

1. **Tourist**: Basic travel preferences and interests
2. **Food Provider**: Restaurant details, cuisine types, delivery radius
3. **Hotel Manager**: Hotel information, star rating, amenities
4. **Event Provider**: Company details, event types, capacity
5. **Tour Guide**: Languages, experience, specialties, hourly rate

## Tech Stack

- React 18 with TypeScript
- React Router for navigation
- React Hook Form for form handling
- Yup for validation
- Axios for API calls
- Lucide React for icons
- CSS3 for styling

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend API running on http://localhost:5000

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tovana-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update the API URL in `.env` if needed:
```
REACT_APP_API_URL=http://localhost:5000/api/v1
```

5. Start the development server:
```bash
npm start
```

The application will open at http://localhost:3000

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Project Structure

```
src/
├── components/          # Reusable components
│   └── LoadingSpinner.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── pages/              # Page components
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── ForgotPassword.tsx
│   └── Dashboard.tsx
├── services/           # API services
│   └── api.ts
├── App.tsx            # Main app component
├── App.css            # Global styles
└── index.tsx          # Entry point
```

## API Integration

The frontend integrates with the Tovana backend API for:

- User registration and authentication
- Password reset functionality
- User profile management
- Role-based data handling

### Authentication Endpoints

- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/forgot-password` - Password reset request
- `POST /api/v1/auth/reset-password/:token` - Password reset
- `GET /api/v1/auth/me` - Get current user

## Multi-step Registration Flow

1. **Step 1**: Role selection
2. **Step 2**: Basic information (name, email, password, contact)
3. **Step 3**: Role-specific information based on selected role

Each role has its own specific form fields and validation rules.

## Styling

The application uses custom CSS with:
- Modern, clean design
- Responsive layout
- Consistent color scheme
- Smooth animations and transitions
- Mobile-first approach

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.