# Quick Reference Guide

## 🚀 Start Commands

### Backend
```bash
cd /workspace/backend
npm start
```

### Frontend
```bash
cd /workspace/frontend
npm run dev
```

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000/api/v1 |
| Homepage | http://localhost:5173/ |
| Sign Up | http://localhost:5173/signup |
| Sign In | http://localhost:5173/signin |
| Admin Dashboard | http://localhost:5173/admin/dashboard |

## 👥 User Roles

| Role | Dashboard URL | Features |
|------|---------------|----------|
| Admin | `/admin/dashboard` | User management, approvals, reports |
| Tourist | `/tourist/dashboard` | View profile, interests, bookings |
| Tour Guide | `/tour_guide/dashboard` | Profile, pricing, specializations |
| Food Provider | `/food_provider/dashboard` | Business info, menu, orders |
| Event Manager | `/event_manager/dashboard` | Organization, events, categories |
| Hotel Manager | `/hotel_manager/dashboard` | Hotel info, facilities, rooms |

## 📁 Key Files

### Frontend
```
src/
├── pages/
│   ├── Home/HomePage.jsx                    # Landing page
│   ├── Auth/SignInPage.jsx                  # Login
│   ├── Auth/SignUpPage.jsx                  # Registration
│   ├── Admin/AdminDashboard.jsx             # Admin panel
│   └── Profile/*.jsx                        # Profile pages
├── components/
│   ├── common/Header/HeaderComponent.jsx    # Navigation
│   ├── common/Footer/FooterComponent.jsx    # Footer
│   └── ProtectedRoute.jsx                   # Route guard
├── context/AuthContext.jsx                  # Auth state
└── services/api.js                          # API calls
```

### Backend
```
src/
├── models/Auth/User.Model.js                # User schema
├── controller/auth/auth.controller.js       # Auth logic
└── routes/Auth/UserRoute.js                 # Auth routes
```

## 🔑 Key Features

### ✅ Authentication
- Multi-step registration
- Role selection
- JWT tokens
- Auto-login
- Protected routes

### ✅ Profiles
- View mode
- Edit mode
- Save to backend
- Success messages
- Validation

### ✅ Navigation
- Header with Dashboard link
- Role-based navigation
- Logout functionality
- Footer with links

### ✅ Admin
- User management
- Approve/reject
- Search & filter
- Reports

## 🔌 API Endpoints

### Auth
```
POST   /auth/register              # Register
POST   /auth/login                 # Login
GET    /auth/me                    # Get profile
PUT    /auth/edit/profile          # Update profile
POST   /auth/logout                # Logout
```

### Admin
```
GET    /admin/users                # All users
GET    /admin/users/statistics     # Stats
GET    /admin/users/pending        # Pending
PUT    /admin/users/verify/:id     # Approve/reject
```

## 🧪 Test Users

Create these in your database:

```javascript
// Admin
{
  email: "admin@tourvana.com",
  password: "Admin123!",
  role: "admin"
}

// Tourist
{
  email: "tourist@tourvana.com",
  password: "Tourist123!",
  role: "tourist"
}
```

## 🎯 Common Tasks

### Register New User
1. Go to `/signup`
2. Select role
3. Fill basic info
4. Fill role details (if provider)
5. Submit

### Edit Profile
1. Login
2. Click "Dashboard" in header
3. Click "Edit Profile"
4. Make changes
5. Click "Save"

### Admin Approve User
1. Login as admin
2. Go to dashboard
3. Find user in "Pending Users"
4. Click "Approve" or "Reject"

## 🐛 Troubleshooting

### Cannot connect to API
- Check backend is running
- Verify `VITE_API_URL` in `.env`
- Check CORS settings

### Build errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### Profile not loading
- Check you're logged in
- Verify token in localStorage
- Check browser console

## 📊 Environment Variables

### Backend `.env`
```
MONGODB_URI=mongodb://localhost:27017/tourvana
JWT_SECRET=your_secret_key_here
PORT=3000
NODE_ENV=development
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:3000/api/v1
```

## 🎨 Component Props

### ProtectedRoute
```jsx
<ProtectedRoute allowedRoles={['admin']}>
  <AdminDashboard />
</ProtectedRoute>
```

### AuthContext
```javascript
const { user, login, register, logout, isAuthenticated } = useAuth();
```

## 💾 localStorage Keys

- `token` - JWT authentication token

## 🔐 Password Requirements

- Minimum 6 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## ⚡ Quick Commands

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 📖 Documentation Links

- [README.md](./frontend/README.md) - Full documentation
- [AUTHENTICATION.md](./frontend/AUTHENTICATION.md) - Auth details
- [QUICK_START.md](./QUICK_START.md) - Setup guide
- [FINAL_IMPLEMENTATION.md](./FINAL_IMPLEMENTATION.md) - Overview

## ✨ Success Indicators

- ✅ Backend running on port 3000
- ✅ Frontend running on port 5173
- ✅ No console errors
- ✅ Can register new user
- ✅ Can login
- ✅ Dashboard loads
- ✅ Profile edits save
- ✅ Logout works

---

**Need Help?** Check the full documentation files!

**Ready to Start?** Run `npm run dev` in both frontend and backend folders!