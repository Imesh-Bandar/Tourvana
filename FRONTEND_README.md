# Tovana Enhanced Frontend

A modern, responsive React frontend application for the Tovana tourism platform, featuring different vendor types, enhanced UI/UX with Material-UI and Tailwind CSS, and seamless backend integration.

## 🌟 Features

### Multi-Vendor Registration System
- **Tourist**: Personal travel preferences and interests
- **Tour Guide**: Experience level, bio, languages, specializations, hourly rates
- **Food Provider**: Business details, cuisine types, delivery areas
- **Event Manager**: Organization info, event categories, licensing
- **Hotel Manager**: Hotel details, facilities, room management

### Enhanced UI/UX
- **Material-UI Components**: Professional, accessible UI components
- **Tailwind CSS**: Utility-first CSS for custom styling
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Modern Animations**: Smooth transitions and interactive effects
- **Glass Morphism**: Modern backdrop blur effects
- **Gradient Backgrounds**: Beautiful color schemes

### Authentication System
- **Multi-step Registration**: Guided signup process with validation
- **Secure Login**: JWT-based authentication
- **Password Recovery**: Email-based password reset
- **Role-based Access**: Different dashboards for different user types

## 🚀 Tech Stack

- **React 19.1.1**: Latest React with modern features
- **Material-UI 6.1.9**: Comprehensive React component library
- **Tailwind CSS 4.1.12**: Utility-first CSS framework
- **Axios 1.7.8**: HTTP client for API communication
- **React Router DOM 7.8.2**: Client-side routing
- **Vite 7.1.2**: Fast build tool and dev server

## 📁 Project Structure

```
frontend/
├── public/
│   ├── demo.html              # Demo page showcasing features
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── common/            # Reusable components
│   │   └── pages/
│   │       ├── Auth/
│   │       │   ├── EnhancedSignInPage.jsx
│   │       │   ├── EnhancedSignUpPage.jsx
│   │       │   └── EnhancedForgotPasswordPage.jsx
│   │       └── Dashboard/
│   │           └── EnhancedDashboard.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx    # Authentication state management
│   ├── services/
│   │   └── api.js            # API service layer
│   ├── App.jsx               # Main app component with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── package.json
└── vite.config.js
```

## 🔧 Backend Integration

The frontend is configured to work with your backend API running on **port 8085**:

- **Base URL**: `http://localhost:8085`
- **API Endpoints**: `/api/v1/*`
- **Authentication**: JWT tokens with automatic header management
- **CORS**: Configured for cross-origin requests

### API Endpoints Used
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/forgot-password` - Password reset request
- `GET /api/v1/auth/me` - Get current user info

## 🎨 UI/UX Features

### Design System
- **Color Palette**: Blue and purple gradients with semantic colors
- **Typography**: Inter font family for modern readability
- **Spacing**: Consistent 8px grid system
- **Shadows**: Layered shadow system for depth

### Interactive Elements
- **Hover Effects**: Subtle animations on interactive elements
- **Loading States**: Spinner animations during API calls
- **Form Validation**: Real-time validation with error messages
- **Responsive Navigation**: Adaptive header and footer

### Accessibility
- **ARIA Labels**: Proper labeling for screen readers
- **Keyboard Navigation**: Full keyboard accessibility
- **Color Contrast**: WCAG compliant color combinations
- **Focus Management**: Clear focus indicators

## 🔐 Authentication Flow

### Registration Process
1. **Step 1**: Basic information (name, email, password)
2. **Step 2**: Role selection with visual cards
3. **Step 3**: Role-specific information forms
4. **Validation**: Real-time form validation
5. **Submission**: Secure API call with error handling

### Login Process
1. **Credentials**: Email and password input
2. **Validation**: Client-side validation
3. **Authentication**: JWT token management
4. **Redirection**: Role-based dashboard routing

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend server running on port 8085

### Installation

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install --legacy-peer-deps
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Frontend: `http://localhost:5173`
   - Demo Page: `http://localhost:5173/demo.html`

### Build for Production
```bash
npm run build
npm run preview
```

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px  
- **Desktop**: > 1024px

### Mobile Features
- Touch-friendly interface
- Swipe gestures
- Optimized form layouts
- Collapsible navigation

## 🎯 Vendor-Specific Features

### Tourist Dashboard
- Trip booking interface
- Saved destinations
- Review system
- Preference management

### Tour Guide Dashboard
- Tour creation and management
- Booking calendar
- Earnings tracking
- Profile customization

### Food Provider Dashboard
- Menu management
- Order processing
- Delivery area settings
- Customer reviews

### Event Manager Dashboard
- Event creation tools
- Attendee management
- Analytics dashboard
- Category management

### Hotel Manager Dashboard
- Room availability
- Booking management
- Facility updates
- Occupancy analytics

## 🔄 State Management

### Authentication Context
- User state management
- Token persistence
- Role-based permissions
- Automatic token refresh

### API Integration
- Centralized API service
- Error handling
- Request/response interceptors
- Loading state management

## 🎨 Customization

### Theme Configuration
The Material-UI theme can be customized in `App.jsx`:

```javascript
const theme = createTheme({
  palette: {
    primary: { main: '#3B82F6' },
    secondary: { main: '#8B5CF6' }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif'
  }
});
```

### Tailwind Configuration
Custom utilities and components can be added via `tailwind.config.js`.

## 🐛 Troubleshooting

### Common Issues

1. **Dependency Conflicts**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Backend Connection**
   - Ensure backend is running on port 8085
   - Check CORS configuration
   - Verify API endpoints

3. **Build Issues**
   ```bash
   npm run build --verbose
   ```

## 🚀 Deployment

### Environment Variables
Create `.env` file for production:
```
VITE_API_BASE_URL=https://your-api-domain.com
VITE_APP_NAME=Tovana
```

### Production Build
```bash
npm run build
```

The `dist/` folder contains the production-ready files.

## 🤝 Contributing

1. Follow the existing code structure
2. Use TypeScript for new components
3. Maintain responsive design principles
4. Add proper error handling
5. Update documentation

## 📄 License

This project is part of the Tovana tourism platform.

---

**Built with ❤️ using React, Material-UI, and Tailwind CSS**