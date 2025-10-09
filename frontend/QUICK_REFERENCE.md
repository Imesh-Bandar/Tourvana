# 🚀 Quick Reference Guide

**For developers who need fast answers without reading long documentation.**

---

## 📁 Where to Find Things

| What you need | Where to look |
|--------------|--------------|
| **Login/Signup logic** | `src/context/AuthContext.jsx` |
| **All API calls** | `src/services/api.js` |
| **Page routing** | `src/App.jsx` |
| **Helper functions** | `src/utils/` folder |
| **Reusable hooks** | `src/hooks/` folder |
| **UI components** | `src/components/` folder |
| **Full pages** | `src/pages/` folder |

---

## 🔑 Most Important Files

### Frontend
1. **`App.jsx`** - All routes (URLs → Pages)
2. **`AuthContext.jsx`** - Login/logout system
3. **`services/api.js`** - ALL server communication
4. **`hooks/useAuth.js`** - Authentication hook (already documented)
5. **`hooks/useBookings.js`** - Booking management
6. **`utils/authUtils.js`** - Auth helper functions

### Backend
1. **`server.js`** - Main server entry
2. **`models/Auth/User.Model.js`** - User data structure
3. **`controller/auth/auth.controller.js`** - Login logic
4. **`routes/` folder** - API endpoints
5. **`middleware/auth.js`** - Authentication check

---

## 💡 Common Code Snippets

### Get Current User
```jsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }
  
  return <div>Hello {user.name}!</div>;
}
```

### Make API Call
```jsx
import api from '../services/api';

// GET request
const data = await api.search.searchProviders({ type: 'food' });

// POST request
const result = await api.booking.createBooking(bookingData);

// With loading state
const [loading, setLoading] = useState(false);

const fetchData = async () => {
  setLoading(true);
  try {
    const response = await api.search.searchProviders();
    setData(response.data);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    setLoading(false);
  }
};
```

### Protected Route (Login Required)
```jsx
// In App.jsx
import ProtectedRoute from './components/ProtectedRoute';

<Route path="/dashboard" element={
  <ProtectedRoute allowedRoles={['tourist']}>
    <Dashboard />
  </ProtectedRoute>
} />
```

### Navigate to Another Page
```jsx
import { useNavigate } from 'react-router-dom';

function MyComponent() {
  const navigate = useNavigate();
  
  const handleClick = () => {
    navigate('/dashboard');
  };
  
  return <button onClick={handleClick}>Go to Dashboard</button>;
}
```

### Form Handling
```jsx
const [formData, setFormData] = useState({
  name: '',
  email: ''
});

const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};

const handleSubmit = async (e) => {
  e.preventDefault();
  // Process form
  const result = await api.someAPI.submit(formData);
};

return (
  <form onSubmit={handleSubmit}>
    <input 
      name="name" 
      value={formData.name} 
      onChange={handleChange} 
    />
    <button type="submit">Submit</button>
  </form>
);
```

### Show Loading/Error States
```jsx
if (loading) {
  return <div>Loading...</div>;
}

if (error) {
  return <div className="error">{error}</div>;
}

if (!data) {
  return <div>No data found</div>;
}

return <div>{/* Show data */}</div>;
```

---

## 🔍 Search Tricks

### Find all uses of a function
```bash
# In VS Code, press Ctrl+Shift+F and search for function name
```

### Find component definition
```bash
# Press Ctrl+P and type component name
```

### Go to file
```bash
# Press Ctrl+P and type filename
```

---

## 🐛 Debugging Checklist

### Page not loading?
- [ ] Check route in `App.jsx`
- [ ] Check import statement
- [ ] Open browser console (F12) for errors
- [ ] Check if authentication is required

### API not working?
- [ ] Check Network tab (F12 → Network)
- [ ] Verify API URL in `.env` file
- [ ] Check if token is in localStorage
- [ ] Verify backend server is running

### State not updating?
- [ ] Check if using `useState` setter function
- [ ] Verify `useEffect` dependencies
- [ ] Check for async/await issues
- [ ] Console.log to debug values

### Styling not working?
- [ ] Check className spelling
- [ ] Verify CSS file is imported
- [ ] Check Tailwind classes
- [ ] Inspect element (F12) to see applied styles

---

## 📝 Code Patterns

### Create a new hook
```javascript
// src/hooks/useMyHook.js
import { useState } from 'react';

export const useMyHook = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const fetchData = async () => {
    setLoading(true);
    // Fetch logic
    setLoading(false);
  };
  
  return { data, loading, fetchData };
};
```

### Create utility function
```javascript
// src/utils/myUtils.js

/**
 * My Utility Function
 * Description
 */
export const myFunction = (param) => {
  // Logic
  return result;
};
```

### Create API endpoint
```javascript
// In services/api.js

export const myAPI = {
  getData: async (params) => {
    return apiCall('/my-endpoint', {
      method: 'GET',
      auth: true,
      params
    });
  }
};
```

---

## 🎨 Component Patterns

### Basic Component
```jsx
function MyComponent({ prop1, prop2 }) {
  return (
    <div>
      <h1>{prop1}</h1>
      <p>{prop2}</p>
    </div>
  );
}
```

### Component with State
```jsx
function MyComponent() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}
```

### Component with Effect
```jsx
function MyComponent() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetchData();
  }, []); // Empty array = run once on mount
  
  const fetchData = async () => {
    const result = await api.getData();
    setData(result);
  };
  
  return <div>{/* Render data */}</div>;
}
```

---

## 🛠️ Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:8085/api/v1
```

### Backend (.env)
```
PORT=8085
MONGODB_URI=mongodb://localhost:27017/tourvana
JWT_SECRET=your-secret-key
```

---

## 📦 Install Dependencies

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
npm start
```

---

## 🔐 Authentication Flow

1. **User logs in** → `AuthContext.login()`
2. **Get token** → Stored in localStorage
3. **Token sent** → In API request headers
4. **Backend validates** → Middleware checks token
5. **User data** → Available via `useAuth().user`

---

## 📚 File Templates

See `COMMENTING_TEMPLATE.md` for:
- Component template
- Page template
- Hook template
- API template
- Backend templates

---

## 🆘 Quick Fixes

### "Cannot read property of undefined"
```javascript
// Instead of:
const name = user.profile.name; // ❌

// Use:
const name = user?.profile?.name; // ✅
```

### "State not updating"
```javascript
// Instead of:
setItems(items.push(newItem)); // ❌

// Use:
setItems([...items, newItem]); // ✅
```

### "Infinite loop in useEffect"
```javascript
// Instead of:
useEffect(() => {
  fetchData();
}); // ❌ No dependency array

// Use:
useEffect(() => {
  fetchData();
}, []); // ✅ Empty array or specific dependencies
```

---

## 🎯 User Roles

| Role | Access | Dashboard URL |
|------|--------|--------------|
| **Tourist** | Browse, book, review | `/tourist/dashboard` |
| **Tour Guide** | Manage tours, bookings | `/tour-guide/dashboard` |
| **Food Provider** | Manage menu, orders | `/food-provider/dashboard` |
| **Event Manager** | Manage events, tickets | `/event-manager/dashboard` |
| **Hotel Manager** | Manage rooms, bookings | `/hotel-manager/dashboard` |
| **Admin** | Full access | `/admin/dashboard` |

---

## 💾 Data Flow

```
User Action → Component → Hook → API Service → Backend → Database
                ↓                                   ↓
            Update UI ← Return Data ← Response ← Query Result
```

---

## 🔗 Useful Links

- **Main Documentation**: `CODE_DOCUMENTATION_GUIDE.md`
- **Structure Guide**: `CODEBASE_STRUCTURE.md`
- **Comment Templates**: `COMMENTING_TEMPLATE.md`
- **API Reference**: `services/api.js`

---

**Remember**: When in doubt, check existing code for examples! 🚀
