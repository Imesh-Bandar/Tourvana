# Environment Configuration Guide

## 🔧 **API URL Configuration Fixed**

The hardcoded localhost URLs have been completely removed and replaced with proper environment variable configuration.

## 📁 **Environment Files**

### **Backend `.env` (Root Directory)**
```env
# Server Configuration
PORT=8085
NODE_ENV=development

# Database Configuration
USERNAME=imeshfsdinfo
PASSWORD=ruM17fFQwMbxmcGZ
MONGO_URL=mongodb+srv://imeshfsdinfo:ruM17fFQwMbxmcGZ@cluster0.wucqjwn.mongodb.net/Touvana?retryWrites=true&w=majority&appName=Cluster0

# JWT Configuration
JWT_EXPIRE=7d
JWT_SECRET=localtourguide
JWT_REFRESH_EXPIRE=30d
JWT_REFRESH_SECRET=localtourguideRefresh
JWT_ACTIVATION_EXPIRE=5m
JWT_ACTIVATION_SECRET=localtourguideActivation

# API URL
VITE_API_URL=http://localhost:8085/api/v1
```

### **Frontend `.env` (Frontend Directory)**
```env
VITE_API_URL=http://localhost:8085/api/v1
```

## 🛠️ **What Was Fixed**

### **1. HomePage.jsx**
- ❌ **Before**: `fetch('http://localhost:8085/api/v1/search/providers')`
- ✅ **After**: Uses `useAPI()` hook which uses environment variables

### **2. LandingPage.jsx**
- ❌ **Before**: `fetch('http://localhost:8085/api/v1/search/category/${category.key}')`
- ✅ **After**: Uses `useAPI()` hook which uses environment variables

### **3. SearchBar.jsx**
- ❌ **Before**: `fetch('http://localhost:8085/api/v1/search/suggestions')`
- ✅ **After**: Uses `useAPI()` hook which uses environment variables

### **4. API Service (services/api.js)**
- ✅ **Enhanced**: Added logging and better environment variable handling
- ✅ **Dynamic**: Uses `import.meta.env.VITE_API_URL` with fallback

## 🚀 **How It Works Now**

### **Development Environment**
```javascript
// Automatically uses: http://localhost:8085/api/v1
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';
```

### **Production Environment**
```javascript
// Uses your production API URL from environment variables
VITE_API_URL=https://your-production-api.com/api/v1
```

### **Staging Environment**
```javascript
// Uses your staging API URL from environment variables
VITE_API_URL=https://staging-api.your-domain.com/api/v1
```

## 🔄 **Components Now Use API Hook**

All components now use the centralized `useAPI()` hook instead of direct fetch calls:

```javascript
// ✅ NEW WAY - Uses environment variables
import { useAPI } from '../../hooks/useAPI';

function MyComponent() {
  const { searchProviders, getProvidersByCategory } = useAPI();
  
  // All API calls now use proper environment configuration
  const results = await searchProviders(filters);
}
```

```javascript
// ❌ OLD WAY - Hardcoded URLs
const response = await fetch('http://localhost:8085/api/v1/search/providers');
```

## 🌍 **Environment Setup for Different Deployments**

### **Local Development**
```bash
# Frontend .env
VITE_API_URL=http://localhost:8085/api/v1

# Backend .env  
PORT=8085
```

### **Production**
```bash
# Frontend .env
VITE_API_URL=https://api.tourvana.com/api/v1

# Backend .env
PORT=443  # or your production port
```

### **Docker Deployment**
```bash
# Frontend .env
VITE_API_URL=http://backend:8085/api/v1

# Backend .env
PORT=8085
```

### **Vercel/Netlify Deployment**
```bash
# Set in deployment platform environment variables
VITE_API_URL=https://your-backend.herokuapp.com/api/v1
```

## 🔍 **Debugging API URLs**

The API service now logs the URL being used in development:

```javascript
// Console output in development
🔗 API Base URL: http://localhost:8085/api/v1
```

## ✅ **Benefits of This Fix**

1. **🌍 Environment Flexibility**: Works in dev, staging, and production
2. **🔒 Security**: No hardcoded URLs in source code
3. **🚀 Easy Deployment**: Just change environment variables
4. **🧹 Clean Code**: Centralized API configuration
5. **🛠️ Better Error Handling**: Consistent error management
6. **📊 Better State Management**: Unified loading and error states
7. **🔄 Reusability**: Single hook for all API operations

## 🎯 **Testing the Fix**

### **1. Local Development**
```bash
# Start backend
npm run dev

# Start frontend (new terminal)
cd frontend
npm start

# Check console for: 🔗 API Base URL: http://localhost:8085/api/v1
```

### **2. Production Build**
```bash
# Build frontend with production API URL
cd frontend
VITE_API_URL=https://your-production-api.com/api/v1 npm run build
```

### **3. Verify API Calls**
- Open browser dev tools
- Check Network tab
- All API calls should use the correct environment-based URL
- No more hardcoded localhost URLs

## 🚨 **Important Notes**

1. **Environment Variables**: Always start with `VITE_` for frontend variables
2. **Build Time**: Frontend environment variables are set at build time, not runtime
3. **Security**: Don't put sensitive data in frontend environment variables
4. **Fallback**: The system falls back to localhost if no environment variable is set

## 🔧 **Troubleshooting**

### **Problem**: API calls still go to localhost in production
**Solution**: Make sure `VITE_API_URL` is set in your deployment environment

### **Problem**: Environment variable not working
**Solution**: 
1. Restart the development server after changing `.env`
2. Make sure the variable starts with `VITE_`
3. Check the console log for the API URL being used

### **Problem**: CORS errors in production
**Solution**: Update backend CORS settings to include your production frontend URL

This fix ensures your application will work correctly in any environment! 🎉