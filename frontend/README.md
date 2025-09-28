# Tovana Frontend

A modern, responsive frontend application for the Tovana tourism platform built with React, Material-UI, and Tailwind CSS.

## Features

### 🎨 Modern UI/UX
- **Material-UI Components**: Professional, accessible components
- **Tailwind CSS**: Utility-first styling for rapid development
- **Custom Theme**: Consistent design system with gradient backgrounds
- **Responsive Design**: Mobile-first approach with breakpoint optimization

### 🔐 Authentication System
- **Multi-step Registration**: Role-based registration with different vendor types
- **Dynamic Forms**: Vendor-specific input fields based on selected role
- **Form Validation**: Comprehensive client-side validation with real-time feedback
- **Password Security**: Strong password requirements with visual indicators

### 👥 Vendor Types
- **Tourist**: Basic profile with travel preferences
- **Food Provider**: Restaurant/business information with cuisine types
- **Hotel Manager**: Hotel details with facilities and room information
- **Event Provider**: Event company details with service offerings
- **Tour Guide**: Professional guide information with specializations

### 🛠️ Technical Features
- **React 19**: Latest React features and performance optimizations
- **React Router**: Client-side routing with protected routes
- **Context API**: Global state management for authentication
- **Custom Hooks**: Reusable form validation and error handling
- **Error Handling**: Comprehensive error management with user-friendly messages
- **Notification System**: Toast notifications for user feedback

## Project Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Forms/
│   │   │   ├── CustomButton.jsx
│   │   │   ├── RoleSelector.jsx
│   │   │   ├── VendorFormFields.jsx
│   │   │   └── VendorRegistrationForm.jsx
│   │   ├── Header/
│   │   ├── Footer/
│   │   └── NotificationSystem.jsx
│   └── pages/
│       ├── Auth/
│       │   ├── SignInPage.jsx
│       │   ├── SignUpPage.jsx
│       │   └── ForgotPasswordPage.jsx
│       ├── Home/
│       ├── Dashboard/
│       └── Admin/
├── contexts/
│   └── AuthContext.jsx
├── hooks/
│   └── useFormValidation.js
├── services/
│   └── api.js
├── theme/
│   └── theme.js
├── utils/
│   ├── validation.js
│   └── errorHandler.js
└── App.jsx
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend running on port 8085

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

### Environment Setup

The frontend is configured to connect to the backend on `http://localhost:8085`. Update the API base URL in `src/services/api.js` if your backend runs on a different port.

## Key Components

### VendorFormFields
Dynamic form component that renders different input fields based on the selected vendor role:

```jsx
<VendorFormFields
  role={selectedRole}
  formData={formData}
  handleChange={handleChange}
  errors={errors}
/>
```

### RoleSelector
Interactive role selection component with visual cards:

```jsx
<RoleSelector
  selectedRole={selectedRole}
  onRoleSelect={handleRoleSelect}
  error={error}
/>
```

### CustomButton
Reusable button component with loading states:

```jsx
<CustomButton
  type="submit"
  loading={loading}
  variant="contained"
  size="large"
>
  Submit
</CustomButton>
```

## Form Validation

The application includes comprehensive form validation:

- **Email Validation**: Proper email format checking
- **Password Strength**: Minimum 8 characters with uppercase, lowercase, numbers, and special characters
- **Phone Validation**: International phone number format
- **Required Fields**: Role-specific required field validation
- **Real-time Feedback**: Immediate validation feedback as users type

## Styling

### Material-UI Theme
Custom theme with:
- Primary colors: Blue gradient (#667eea to #764ba2)
- Consistent typography using Inter font
- Custom component styling
- Rounded corners and modern shadows

### Tailwind CSS
Utility classes for:
- Layout and spacing
- Responsive design
- Custom animations
- Background gradients

## API Integration

The frontend communicates with the backend through:

- **Base URL**: `http://localhost:8085/api/v1`
- **Authentication**: JWT token-based authentication
- **Error Handling**: Comprehensive error management
- **Loading States**: Visual feedback during API calls

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Follow the existing code style
2. Use TypeScript for new components
3. Add proper error handling
4. Include form validation
5. Test on multiple screen sizes

## License

This project is part of the Tovana tourism platform.