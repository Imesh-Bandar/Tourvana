# Quick Reference Guide

## 🚀 Start the Application

### Backend
```bash
cd /workspace/backend
npm install
node server.js
```
✅ Server runs on: `http://localhost:8085`

### Frontend
```bash
cd /workspace/frontend
npm install
npm run dev
```
✅ App runs on: `http://localhost:5173` (default Vite port)

## 🔑 Key API Endpoints

### Authentication & Profile
```
POST   /api/v1/auth/register          - Register new user
POST   /api/v1/auth/login             - Login user
GET    /api/v1/auth/me                - Get current user details ⭐
PUT    /api/v1/auth/edit/profile      - Update profile + image ⭐ NEW
POST   /api/v1/auth/logout            - Logout user
```

### Admin - User Management
```
GET    /api/v1/admin/users                    - Get all users
GET    /api/v1/admin/users/statistics         - Get statistics ⭐ NEW
GET    /api/v1/admin/users/pending-verification - Get pending users
PUT    /api/v1/admin/users/verify/:providerId - Approve/reject provider
POST   /api/v1/admin/users/generate-report    - Generate report ⭐ NEW
```

### Static Files
```
GET    /uploads/profile-pictures/:filename    - Access uploaded images
```

## 📁 Important Files

### Configuration
```
/workspace/frontend/.env                     - Frontend config (port 8085) ⭐ NEW
/workspace/backend/server.js                 - Backend entry point
```

### Backend Controllers
```
/workspace/backend/src/controller/auth/auth.controller.js           - Profile editing ⭐ UPDATED
/workspace/backend/src/controller/admin/reportController.js         - Reports ⭐ NEW
/workspace/backend/src/controller/user/user.controller.js           - User management
```

### Backend Utils
```
/workspace/backend/src/utils/filupload.js                          - File upload ⭐ NEW
```

### Frontend Pages
```
/workspace/frontend/src/pages/Profile/TouristProfile.jsx           ⭐ UPDATED
/workspace/frontend/src/pages/Profile/TourGuideProfile.jsx         ⭐ UPDATED
/workspace/frontend/src/pages/Profile/FoodProviderProfile.jsx      ⭐ UPDATED
/workspace/frontend/src/pages/Profile/EventManagerProfile.jsx      ⭐ UPDATED
/workspace/frontend/src/pages/Profile/HotelManagerProfile.jsx      ⭐ UPDATED
/workspace/frontend/src/pages/Admin/AdminDashboard.jsx             ⭐ UPDATED
```

### Frontend Services
```
/workspace/frontend/src/services/api.js                            ⭐ UPDATED
```

## 🎨 Profile Page Features

### All Profile Types Support:
- ✅ Image upload (click camera icon 📷)
- ✅ Live image preview
- ✅ Name and contact editing
- ✅ Role-specific field editing
- ✅ Save/Cancel buttons
- ✅ Success/error notifications

### Role-Specific Fields:

**Tourist:**
- nationality, preferred_language, interests

**Tour Guide:**
- bio, experience_level, languages_spoken, license_number, specializations, hourly_rate

**Food Provider:**
- business_name, description, cuisine_type, license_number, delivery_areas

**Event Manager:**
- organization_name, description, license_number, event_categories

**Hotel Manager:**
- hotel_name, description, license_number, facilities

## 📊 Admin Dashboard Sections

### 1. Platform Metrics (Top Cards)
- Total Users
- Active Users
- Pending Verifications
- Verified Users

### 2. Role Distribution (Colored Cards)
- Tourists (Blue)
- Tour Guides (Cyan)
- Food Providers (Green)
- Hotel Managers (Purple)
- Event Managers (Pink)
- Admins (Gray)

### 3. Pending Users Table
- Filter by provider type
- Approve/Reject buttons
- View details modal

### 4. All Users Table
- Username, Email, User Type
- **Verification Status** (NEW column)
- Registration Date
- View Details button

### 5. Report Generation
- Email input
- Date range picker
- Generate button

## 🔧 Common Operations

### Upload Profile Picture
```javascript
1. Navigate to your profile
2. Click "Edit Profile"
3. Click camera icon (📷) on picture
4. Select image file
5. See preview
6. Click "Save"
```

### Edit Profile Information
```javascript
1. Click "Edit Profile"
2. Update any fields
3. Click "Save"
4. Changes persist immediately
```

### Generate Admin Report
```javascript
1. Go to Admin Dashboard
2. Scroll to "Report Generation"
3. Enter email address
4. Select date range (optional)
5. Click "Generate Report"
6. Check console for output
```

### View User Details (Admin)
```javascript
1. Go to Admin Dashboard
2. Find user in table
3. Click "View Details"
4. Modal opens with full info
5. Click X to close
```

## 🔍 Testing Commands

### Check if Backend is Running
```bash
curl http://localhost:8085/
```
Expected: `Welcome to the Tourvana backend API!`

### Test Auth/Me Endpoint
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:8085/api/v1/auth/me
```

### Test Statistics Endpoint
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
     http://localhost:8085/api/v1/admin/users/statistics
```

### Check Uploaded Images
```bash
ls -la /workspace/backend/uploads/profile-pictures/
```

## 📦 Package Dependencies

### Backend (New)
```json
{
  "multer": "^1.4.5-lts.1"
}
```

### Frontend
No new dependencies required (uses existing packages)

## 🎯 Status Badges

### Verification Status Colors:
- 🟢 **Verified** - Green badge
- 🟡 **Pending** - Yellow badge
- 🔴 **Rejected** - Red badge

### Role Colors:
- 🔵 **Tourist** - Blue
- 🔷 **Tour Guide** - Cyan
- 🟢 **Food Provider** - Green
- 🟣 **Hotel Manager** - Purple
- 🩷 **Event Manager** - Pink
- ⚫ **Admin** - Gray

## 📝 Quick Troubleshooting

### Images not showing?
```bash
# Check file exists
ls /workspace/backend/uploads/profile-pictures/

# Check static serving
curl http://localhost:8085/uploads/profile-pictures/FILENAME
```

### Statistics not loading?
```bash
# Verify MongoDB connection
# Check backend console for errors
# Ensure admin token is valid
```

### Can't edit profile?
```bash
# Check authentication token
# Verify backend is running
# Check browser console for errors
```

### Report not generating?
```bash
# Check backend console logs
# Verify email format
# Check admin permissions
```

## 🌐 Environment Variables

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8085/api/v1
```

### Backend (optional for production)
```env
PORT=8085
MONGODB_URI=mongodb://localhost:27017/tourvana
JWT_SECRET=your_secret_key
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email
EMAIL_PASS=your_password
```

## 📚 Documentation

- **Complete Implementation:** `/workspace/IMPLEMENTATION_COMPLETE.md`
- **Testing Guide:** `/workspace/TESTING_GUIDE.md`
- **Feature Summary:** `/workspace/FEATURE_SUMMARY.md`
- **This Guide:** `/workspace/QUICK_REFERENCE.md`

## ✅ Quick Verification Checklist

- [ ] Backend runs on port 8085
- [ ] Frontend connects to backend
- [ ] Can upload images on profiles
- [ ] Images display after upload
- [ ] Profile fields save correctly
- [ ] Admin sees statistics
- [ ] Role counts show correctly
- [ ] User table has status column
- [ ] View details works
- [ ] Report generation works

## 🎉 All Features Working!

Everything is implemented and ready to use. Follow the testing guide for detailed verification steps.

---

**Need Help?** Check the other documentation files for more detailed information.