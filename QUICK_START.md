# Quick Start Guide - Tourvana Authentication System

## 🚀 Get Started in 5 Minutes

### Step 1: Backend Setup
```bash
cd /workspace/backend
npm install

# Create .env file with:
# MONGODB_URI=your_mongodb_connection_string
# JWT_SECRET=your_secret_key_here
# PORT=3000

npm start
```

### Step 2: Frontend Setup
```bash
cd /workspace/frontend
npm install

# Create .env file
cp .env.example .env

# Edit .env:
# VITE_API_URL=http://localhost:3000/api/v1

npm run dev
```

### Step 3: Open Browser
Navigate to: `http://localhost:5173`

## 📝 Test the System

### Landing Page
1. Visit `http://localhost:5173`
2. See the hero section: "Discover the Authentic Heart of Lanka"
3. Explore features: Authentic Tours, Local Communities, Secure Bookings
4. View services: Tours, Food, Hotels, Events
5. Click "Get Started" or "Sign Up Now" button

### Register as Tourist
1. Click "Sign Up" (from header or landing page buttons)
2. Select "Tourist" 🧳
3. Enter: Name, Email, Password
4. Click "Sign up"
5. ✅ Automatically redirected to dashboard

### Register as Service Provider
1. Click "Sign Up"
2. Select "Tour Guide" 🗺️ (or any provider)
3. Enter basic info
4. Fill provider details
5. Click "Sign up"
6. ⏳ Account pending admin approval

### Login
1. Click "Log in"
2. Enter email and password
3. ✅ Redirected to your dashboard

### Admin Dashboard
1. Login as admin
2. Go to `/admin/dashboard`
3. Approve/reject pending users
4. View statistics
5. Generate reports

## 🎨 What You'll See

### Landing Page (Homepage)
- Hero section with stunning background image
- "Discover the Authentic Heart of Lanka" heading
- "Get Started" call-to-action button (links to /signup)
- Three feature cards:
  - Discover Authentic Tours
  - Support Local Communities  
  - Secure & Transparent Bookings
- Services showcase (Tours, Food, Hotels, Events)
- Call-to-action section with "Sign Up Now" button
- Statistics: 1000+ Travelers, 150+ Guides, 200+ Partners
- Beautiful gradient backgrounds and smooth transitions
- Fully responsive design

### Sign Up Page
- Beautiful stepper (1→2→3)
- Role selection cards
- Form with validation
- Real-time error messages

### Sign In Page
- Clean, simple form
- "Welcome Back to Tovana" header
- Forgot password link

### Admin Dashboard
- Platform metrics cards
- Search bar
- Pending users table
- All users table
- Report generation form

### Profile Pages
Each role has unique profile:
- **Tourist**: Personal info + interests
- **Tour Guide**: Bio + specializations + documents
- **Food Provider**: Business info + reviews
- **Hotel Manager**: Hotel info + facilities
- **Event Manager**: Organization info

## 🔑 Key Features

- ✅ Multi-step registration
- ✅ Role-based dashboards
- ✅ Profile pages for all roles
- ✅ Admin user management
- ✅ JWT authentication
- ✅ Protected routes
- ✅ Responsive design
- ✅ Modern UI with Tailwind CSS

## 📂 Important Files

```
Frontend:
- /workspace/frontend/src/pages/Auth/SignUpPage.jsx
- /workspace/frontend/src/pages/Auth/SignInPage.jsx
- /workspace/frontend/src/pages/Admin/AdminDashboard.jsx
- /workspace/frontend/src/pages/Profile/*.jsx
- /workspace/frontend/src/context/AuthContext.jsx
- /workspace/frontend/src/services/api.js

Backend:
- /workspace/backend/src/models/Auth/User.Model.js
- /workspace/backend/src/controller/auth/*.js
- /workspace/backend/src/routes/Auth/UserRoute.js
```

## 🔧 Troubleshooting

### Cannot connect to API
- Check backend is running on port 3000
- Verify VITE_API_URL in .env
- Check for CORS errors in console

### Build errors
```bash
cd /workspace/frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### MongoDB connection issues
- Check MONGODB_URI in backend .env
- Ensure MongoDB is running
- Check network connectivity

## 📖 Full Documentation

- `/workspace/frontend/README.md` - Complete feature list
- `/workspace/frontend/AUTHENTICATION.md` - Auth system details
- `/workspace/IMPLEMENTATION_SUMMARY.md` - Technical overview
- `/workspace/backend/src/docs/Api.md` - API documentation

## 🎯 Test Credentials (After Setup)

Create these users to test:

**Admin**:
```
Email: admin@tourvana.com
Password: Admin123!
Role: admin
```

**Tourist**:
```
Email: tourist@tourvana.com  
Password: Tourist123!
Role: tourist
```

**Tour Guide**:
```
Email: guide@tourvana.com
Password: Guide123!
Role: tour_guide
```

## 🌐 URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api/v1
- **Sign Up**: http://localhost:5173/signup
- **Sign In**: http://localhost:5173/signin
- **Admin Dashboard**: http://localhost:5173/admin/dashboard

## 📱 Mobile Testing

Test on mobile by accessing:
- Find your local IP: `ifconfig` or `ipconfig`
- Access: `http://YOUR_IP:5173`
- Works on phones/tablets on same network

## ✅ Verification Checklist

- [ ] Backend running without errors
- [ ] Frontend running on port 5173
- [ ] Can access homepage
- [ ] Sign up page loads with stepper
- [ ] Can register new tourist
- [ ] Can register service provider
- [ ] Can log in
- [ ] Dashboard loads after login
- [ ] Profile page displays correctly
- [ ] Admin dashboard shows data
- [ ] Can log out successfully

## 🎉 You're Ready!

The system is fully functional with:
- ✨ Beautiful UI matching the design
- 🔐 Secure authentication
- 👥 Role-based access control
- 📊 Admin dashboard
- 👤 Profile pages for all roles
- 📱 Responsive design
- 🚀 Production-ready code

## 💡 Need Help?

1. Check the console for errors
2. Review the documentation files
3. Verify environment variables
4. Check API endpoint responses
5. Ensure backend is connected to MongoDB

---

**Ready to explore?** Start with `/signup` and create your account!