# 📁 Tourvana Codebase Structure & Documentation

## 🎯 Purpose
This document provides a **beginner-friendly** guide to understanding the entire codebase structure, making it easy to navigate, edit, and maintain the code **without needing React knowledge**.

---

## 📚 Table of Contents
1. [Quick Start Guide](#quick-start-guide)
2. [Frontend Structure](#frontend-structure)
3. [Backend Structure](#backend-structure)
4. [How Components Work Together](#how-components-work-together)
5. [Common Tasks](#common-tasks)
6. [File Naming Conventions](#file-naming-conventions)

---

## 🚀 Quick Start Guide

### What This App Does
- **Tourvana** is a tourism platform connecting tourists with service providers (restaurants, hotels, tour guides, event managers)
- Users can browse, book, and review services
- Providers can manage their offerings and bookings
- Admins oversee the platform

### Tech Stack (Simple Explanation)
- **Frontend**: React (shows web pages to users)
- **Backend**: Node.js/Express (handles data and business logic)
- **Database**: MongoDB (stores all information)
- **Real-time**: Socket.io (instant updates like chat)

---

## 🎨 Frontend Structure

```
frontend/src/
├── 📄 App.jsx                    # Main app - defines all pages and routes
├── 📄 main.jsx                   # App starting point
│
├── 📁 components/                # Reusable UI pieces (60 files)
│   ├── common/                   # Used everywhere (headers, footers, alerts)
│   ├── Dashboard/                # Dashboard widgets
│   ├── Booking/                  # Booking-related components
│   ├── Chat/                     # Chat interface
│   ├── Food/                     # Restaurant/food components
│   └── ...
│
├── 📁 pages/                     # Full page views (53 files)
│   ├── Home/                     # Landing pages
│   ├── Auth/                     # Login/Signup
│   ├── Tourist/                  # Tourist-specific pages
│   ├── Admin/                    # Admin dashboard
│   ├── Browse/                   # Browse services
│   └── ...
│
├── 📁 context/                   # Global state management
│   └── AuthContext.jsx           # Manages login/logout for entire app
│
├── 📁 hooks/                     # Reusable logic (7 files)
│   ├── useAuth.js                # Authentication logic
│   ├── useBookings.js            # Booking management
│   ├── useSearch.js              # Search functionality
│   └── ...
│
├── 📁 services/                  # API communication (4 files)
│   ├── api.js                    # Main API service (ALL server calls)
│   ├── socketService.js          # Real-time communication
│   ├── chatService.js            # Chat functionality
│   └── notificationService.js    # Notifications
│
└── 📁 utils/                     # Helper functions (11 files)
    ├── authUtils.js              # Authentication helpers
    ├── bookingHelpers.js         # Booking utilities
    ├── imageUtils.js             # Image management
    └── ...
```

### 🔑 Key Files Explained

#### **App.jsx** - The Router
- **What it does**: Defines which URL shows which page
- **Example**: 
  - `/` → Home page
  - `/signin` → Login page
  - `/tourist/dashboard` → Tourist dashboard (protected)
- **How it works**: Uses React Router to switch between pages without reloading

#### **AuthContext.jsx** - Authentication Manager
- **What it does**: Manages who's logged in across the entire app
- **Provides**: `login()`, `logout()`, `register()`, `user` data
- **How it works**: Stores user info in browser, shares it with all components

#### **services/api.js** - API Hub
- **What it does**: ALL communication with backend server
- **Categories**:
  - `authAPI` → Login, register, logout
  - `profileAPI` → User profile management
  - `bookingAPI` → Create and manage bookings
  - `searchAPI` → Search providers
  - `adminAPI` → Admin operations
- **Usage**: `import api from '../services/api'`

---

## 🎭 Component Types

### 1. **Pages** (Full screens)
- Complete views that users see
- Examples: Dashboard, Profile Page, Booking Page
- Located in: `src/pages/`

### 2. **Components** (Reusable pieces)
- Small parts used in multiple places
- Examples: Header, Footer, Alert, Card
- Located in: `src/components/`

### 3. **Hooks** (Reusable logic)
- Functions that handle complex operations
- Examples: `useAuth()`, `useBookings()`, `useSearch()`
- Located in: `src/hooks/`

### 4. **Utils** (Helper functions)
- Simple utility functions
- Examples: Format date, validate email, compress image
- Located in: `src/utils/`

---

## ⚙️ Backend Structure

```
backend/src/
├── 📄 server.js                  # Main server entry point
│
├── 📁 models/                    # Database schemas (38 files)
│   ├── Auth/                     # User models
│   ├── Booking/                  # Booking models
│   ├── Food/                     # Food item models
│   └── ...
│
├── 📁 controller/                # Business logic (60+ files)
│   ├── auth/                     # Authentication logic
│   ├── booking/                  # Booking operations
│   ├── Food/                     # Food provider logic
│   └── ...
│
├── 📁 routes/                    # API endpoints (45 files)
│   ├── Auth/                     # /api/auth/*
│   ├── Booking/                  # /api/bookings/*
│   ├── Food/                     # /api/food/*
│   └── ...
│
├── 📁 middleware/                # Request processing (4 files)
│   ├── auth.js                   # Authentication check
│   ├── errorHandler.js           # Error handling
│   └── upload.js                 # File uploads
│
└── 📁 utils/                     # Helper functions
    ├── validator.js              # Input validation
    └── errorResponse.js          # Error formatting
```

### 🔑 Backend Concepts

#### **Models** (What data looks like)
- Define structure of data in database
- Example: User model has name, email, password, role
- Uses Mongoose schemas

#### **Controllers** (What happens)
- Handle requests and responses
- Example: Login controller checks password, creates token
- Business logic lives here

#### **Routes** (Where to send requests)
- Map URLs to controller functions
- Example: `POST /api/auth/login` → calls login controller
- Define API endpoints

#### **Middleware** (Before/after processing)
- Run before or after main logic
- Examples: Check if user is logged in, validate data, handle errors
- Like security checkpoints

---

## 🔄 How It All Works Together

### Example: User Login Flow

1. **User Action**: Clicks "Login" button
   ```
   Location: SignInPage.jsx (frontend/src/pages/Auth/)
   ```

2. **Call Auth Hook**: 
   ```jsx
   const { login } = useAuth();
   await login({ email, password });
   ```

3. **API Request**: 
   ```
   Location: AuthContext.jsx
   Calls: authAPI.login(credentials)
   ```

4. **Server Receives**: 
   ```
   Route: POST /api/auth/login
   File: backend/src/routes/Auth/UserRoute.js
   ```

5. **Controller Processes**: 
   ```
   File: backend/src/controller/auth/auth.controller.js
   - Checks email exists
   - Verifies password
   - Creates token
   ```

6. **Database Query**: 
   ```
   Model: backend/src/models/Auth/User.Model.js
   - Finds user by email
   ```

7. **Response Sent**: 
   ```
   Server → Frontend
   { success: true, user: {...}, token: "..." }
   ```

8. **Frontend Updates**: 
   ```
   - Saves token in localStorage
   - Updates user state
   - Redirects to dashboard
   ```

9. **User Sees**: Dashboard page

---

## 📝 Common Tasks

### 1. Add a New Page

**Step 1**: Create page file
```jsx
// frontend/src/pages/MyPage/MyNewPage.jsx

/**
 * My New Page
 * Description of what this page does
 */
import React from 'react';

function MyNewPage() {
  return (
    <div>
      <h1>My New Page</h1>
    </div>
  );
}

export default MyNewPage;
```

**Step 2**: Add route in App.jsx
```jsx
// Import the page
import MyNewPage from './pages/MyPage/MyNewPage';

// Add route
<Route path="/my-new-page" element={<MyNewPage />} />
```

**Step 3**: Add navigation link
```jsx
<Link to="/my-new-page">Go to My Page</Link>
```

### 2. Add a New API Endpoint

**Step 1**: Create controller function
```javascript
// backend/src/controller/myController.js

/**
 * My Controller Function
 * Does something specific
 */
exports.myFunction = async (req, res) => {
  try {
    // Your logic here
    const data = await MyModel.find();
    
    res.status(200).json({
      success: true,
      data: data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
```

**Step 2**: Create route
```javascript
// backend/src/routes/myRoutes.js

const express = require('express');
const router = express.Router();
const { myFunction } = require('../controller/myController');

// Define route
router.get('/my-endpoint', myFunction);

module.exports = router;
```

**Step 3**: Register route in server.js
```javascript
const myRoutes = require('./routes/myRoutes');
app.use('/api/my', myRoutes);
```

**Step 4**: Add to frontend API service
```javascript
// frontend/src/services/api.js

export const myAPI = {
  getData: async () => {
    return apiCall('/my/my-endpoint', {
      method: 'GET',
      auth: true,
    });
  },
};
```

**Step 5**: Use in component
```jsx
import api from '../services/api';

const data = await api.myAPI.getData();
```

### 3. Add Authentication to a Route

**Backend**: Add auth middleware
```javascript
const { protect } = require('../middleware/auth');

router.get('/protected', protect, myController);
```

**Frontend**: Wrap in ProtectedRoute
```jsx
<Route path="/protected" element={
  <ProtectedRoute allowedRoles={['admin']}>
    <MyPage />
  </ProtectedRoute>
} />
```

---

## 🏷️ File Naming Conventions

### Frontend
- **Components**: PascalCase (MyComponent.jsx)
- **Pages**: PascalCase (HomePage.jsx)
- **Hooks**: camelCase with 'use' prefix (useMyHook.js)
- **Utils**: camelCase (myUtil.js)
- **Services**: camelCase (myService.js)

### Backend
- **Controllers**: camelCase (myController.js)
- **Models**: PascalCase (MyModel.js)
- **Routes**: camelCase (myRoutes.js)
- **Middleware**: camelCase (myMiddleware.js)

---

## 🎨 Code Style Guidelines

### Comments
```javascript
// ❌ Bad comment
// This function does stuff
function doStuff() { }

// ✅ Good comment
/**
 * Calculate Total Price
 * Adds item price with tax and shipping
 * 
 * @param {number} price - Item price
 * @param {number} tax - Tax percentage
 * @returns {number} Final price
 */
function calculateTotalPrice(price, tax) {
  const taxAmount = price * (tax / 100);
  return price + taxAmount;
}
```

### Variable Names
```javascript
// ❌ Bad
const d = new Date();
const x = user.data;

// ✅ Good
const currentDate = new Date();
const userData = user.data;
```

### Functions
```javascript
// ❌ Bad - unclear purpose
function process(data) {
  // ...
}

// ✅ Good - clear purpose
function validateUserEmail(email) {
  // Check if email format is valid
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
```

---

## 🔧 Debugging Tips

### Frontend Issues

**1. Component not showing**
- Check route in App.jsx
- Check import statement
- Check for JavaScript errors in browser console (F12)

**2. API not working**
- Check network tab in browser (F12 → Network)
- Verify API endpoint URL
- Check if user is authenticated

**3. State not updating**
- Check if using useState correctly
- Verify useEffect dependencies
- Check console for errors

### Backend Issues

**1. Endpoint not found**
- Check route definition
- Verify route is registered in server.js
- Check HTTP method (GET, POST, etc.)

**2. Database errors**
- Check MongoDB connection
- Verify model schema
- Check query syntax

**3. Authentication errors**
- Check token in request headers
- Verify middleware is applied
- Check user permissions

---

## 📚 Learning Resources

### For Beginners
1. **JavaScript Basics**: Variables, functions, arrays, objects
2. **React Basics**: Components, props, state, hooks
3. **Node.js Basics**: Modules, async/await, Express
4. **MongoDB Basics**: Documents, collections, queries

### Documentation
- React: https://react.dev
- Express: https://expressjs.com
- MongoDB: https://docs.mongodb.com
- Socket.io: https://socket.io/docs

---

## 🚀 Next Steps

1. **Read this guide** to understand structure
2. **Explore one feature** (e.g., booking system)
3. **Make small changes** and see results
4. **Use existing code** as examples
5. **Ask questions** - code is meant to be understood!

Remember: **Every expert was once a beginner. Take it step by step!** 🌟
