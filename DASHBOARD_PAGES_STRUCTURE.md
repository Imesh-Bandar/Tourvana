# 📄 Separate Dashboard Pages - Implementation Plan

## ✅ CONFIRMED REQUIREMENT

Each user role needs their **OWN SEPARATE DASHBOARD PAGE**:

1. ✅ **Event Manager** - Has their own page
2. ⚠️ **Food Provider** - Needs their own page
3. ⚠️ **Hotel Manager** - Needs their own page  
4. ⚠️ **Tour Guide** - Needs their own page
5. ⚠️ **Tourist** - Needs their own page
6. ✅ **Admin** - Already has their own page

---

## 📁 EXACT FILE STRUCTURE NEEDED

```
/workspace/frontend/src/pages/

1. EventManager/
   └── EventManagerDashboard.jsx          ✅ CREATED

2. FoodProvider/
   └── FoodProviderDashboard.jsx          ⚠️ TO CREATE

3. HotelManager/
   └── HotelManagerDashboard.jsx          ⚠️ TO CREATE

4. TourGuide/
   └── TourGuideDashboard.jsx             ⚠️ TO CREATE

5. Tourist/
   └── TouristDashboard.jsx               ⚠️ TO CREATE

6. Admin/
   └── AdminDashboard.jsx                 ✅ EXISTS
```

---

## 🎯 EACH PAGE IS COMPLETELY SEPARATE

### 1. Event Manager Dashboard Page
**File**: `frontend/src/pages/EventManager/EventManagerDashboard.jsx` ✅

**Route**: `/event-manager/dashboard`

**Access**: Only for users with `primary_role === 'event_manager'`

**Features**:
- View event bookings
- Accept/Reject bookings
- Check-in attendees
- Manage events (create/edit/delete)
- Manage tickets

---

### 2. Food Provider Dashboard Page
**File**: `frontend/src/pages/FoodProvider/FoodProviderDashboard.jsx` ⚠️

**Route**: `/food-provider/dashboard`

**Access**: Only for users with `primary_role === 'food_provider'`

**Features**:
- View food orders
- Accept/Reject orders
- Update order status (preparing → ready → delivered)
- Manage menu items (create/edit/delete)
- Manage categories
- View order analytics

---

### 3. Hotel Manager Dashboard Page
**File**: `frontend/src/pages/HotelManager/HotelManagerDashboard.jsx` ⚠️

**Route**: `/hotel-manager/dashboard`

**Access**: Only for users with `primary_role === 'hotel_manager'`

**Features**:
- View hotel bookings
- Accept/Reject bookings
- Check-in guests
- Check-out guests
- Manage rooms (create/edit/delete)
- Manage packages (create/edit/delete)
- Calendar view of bookings

---

### 4. Tour Guide Dashboard Page
**File**: `frontend/src/pages/TourGuide/TourGuideDashboard.jsx` ⚠️

**Route**: `/tour-guide/dashboard`

**Access**: Only for users with `primary_role === 'tour_guide'`

**Features**:
- View tour bookings
- Accept/Reject bookings
- Provide custom quotes
- Start trip
- Complete trip
- Manage trip packages (create/edit/delete)
- Photo gallery management
- Itinerary builder

---

### 5. Tourist Dashboard Page
**File**: `frontend/src/pages/Tourist/TouristDashboard.jsx` ⚠️

**Route**: `/tourist/dashboard`

**Access**: Only for users with `primary_role === 'tourist'`

**Features**:
- View ALL bookings (food, events, hotels, tours)
- Filter by booking type
- Filter by status
- View booking details
- Cancel bookings
- Add reviews
- Track booking status

---

### 6. Admin Dashboard Page
**File**: `frontend/src/pages/Admin/AdminDashboard.jsx` ✅

**Route**: `/admin/dashboard`

**Access**: Only for users with `primary_role === 'admin'`

**Features**:
- User management
- Provider approval
- System statistics
- Reports

---

## 🔐 ROUTING SETUP

In your `App.jsx` or router file:

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

// Import all dashboards
import EventManagerDashboard from './pages/EventManager/EventManagerDashboard';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import HotelManagerDashboard from './pages/HotelManager/HotelManagerDashboard';
import TourGuideDashboard from './pages/TourGuide/TourGuideDashboard';
import TouristDashboard from './pages/Tourist/TouristDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  
  if (!user) return <Navigate to="/signin" />;
  
  if (allowedRole && user.primary_role !== allowedRole) {
    return <Navigate to={`/${user.primary_role}/dashboard`} />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        {/* Dashboard routes - Each role gets their own separate page */}
        <Route 
          path="/event-manager/dashboard" 
          element={
            <ProtectedRoute allowedRole="event_manager">
              <EventManagerDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/food-provider/dashboard" 
          element={
            <ProtectedRoute allowedRole="food_provider">
              <FoodProviderDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/hotel-manager/dashboard" 
          element={
            <ProtectedRoute allowedRole="hotel_manager">
              <HotelManagerDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/tour-guide/dashboard" 
          element={
            <ProtectedRoute allowedRole="tour_guide">
              <TourGuideDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/tourist/dashboard" 
          element={
            <ProtectedRoute allowedRole="tourist">
              <TouristDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Redirect based on role */}
        <Route path="/dashboard" element={<DashboardRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

// Redirect to role-specific dashboard
const DashboardRedirect = () => {
  const { user } = useContext(AuthContext);
  
  if (!user) return <Navigate to="/signin" />;
  
  return <Navigate to={`/${user.primary_role}/dashboard`} />;
};
```

---

## 📝 IMPLEMENTATION CHECKLIST

### ✅ Already Done:
- [x] Event Manager Dashboard page created
- [x] Admin Dashboard page exists
- [x] Backend APIs all working
- [x] API service layer complete
- [x] Authentication working

### ⚠️ Need to Create:

- [ ] **Food Provider Dashboard Page**
  - File: `frontend/src/pages/FoodProvider/FoodProviderDashboard.jsx`
  - Copy EventManagerDashboard.jsx as template
  - Update to use `foodBookingAPI`
  - Customize for food orders management

- [ ] **Hotel Manager Dashboard Page**
  - File: `frontend/src/pages/HotelManager/HotelManagerDashboard.jsx`
  - Copy EventManagerDashboard.jsx as template
  - Update to use `hotelBookingAPI`
  - Customize for hotel bookings management
  - Add check-in/check-out buttons

- [ ] **Tour Guide Dashboard Page**
  - File: `frontend/src/pages/TourGuide/TourGuideDashboard.jsx`
  - Copy EventManagerDashboard.jsx as template
  - Update to use `tourGuideBookingAPI`
  - Customize for tour bookings management
  - Add start/complete trip buttons

- [ ] **Tourist Dashboard Page**
  - File: `frontend/src/pages/Tourist/TouristDashboard.jsx`
  - Unique implementation (not copied)
  - Fetch from all 4 booking APIs
  - Show unified booking view
  - Add filter by type and status

---

## 🎨 VISUAL LAYOUT

Each dashboard page will look like this:

```
┌─────────────────────────────────────────────────────────────┐
│  [ROLE] Dashboard                               [User Menu]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │   Total     │ │   Pending   │ │  Confirmed  │          │
│  │  Bookings   │ │   Orders    │ │   Orders    │          │
│  │     50      │ │      12     │ │      35     │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐│
│  │ [Bookings] [Manage Items] [Analytics]                  ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│  ┌────────────────────────────────────────────────────────┐│
│  │ Search: [_______________]  Filter: [All] [Pending]     ││
│  └────────────────────────────────────────────────────────┘│
│                                                              │
│  ┌────────────────────────────────────────────────────────┐│
│  │ Bookings Table                                          ││
│  │ ┌──────┬──────────┬────────┬────────┬──────────────┐  ││
│  │ │ ID   │ Customer │ Date   │ Amount │ Actions      │  ││
│  │ ├──────┼──────────┼────────┼────────┼──────────────┤  ││
│  │ │ #001 │ John Doe │ Oct 10 │ $50.00 │ [View][✓][✗]│  ││
│  │ │ #002 │ Jane Doe │ Oct 11 │ $75.00 │ [View][✓][✗]│  ││
│  │ └──────┴──────────┴────────┴────────┴──────────────┘  ││
│  └────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 QUICK IMPLEMENTATION STEPS

### Step 1: Create Food Provider Page (2-3 hours)

```bash
# 1. Create the file
cp /workspace/frontend/src/pages/EventManager/EventManagerDashboard.jsx \
   /workspace/frontend/src/pages/FoodProvider/FoodProviderDashboard.jsx
```

**Then edit the file**:
1. Change component name to `FoodProviderDashboard`
2. Change import to `import { foodBookingAPI } from '../../services/api'`
3. Replace all `eventBookingAPI` with `foodBookingAPI`
4. Update text: "Event Bookings" → "Food Orders"
5. Update button labels for food-specific actions
6. Export as `export default FoodProviderDashboard`

### Step 2: Create Hotel Manager Page (2-3 hours)

```bash
cp /workspace/frontend/src/pages/EventManager/EventManagerDashboard.jsx \
   /workspace/frontend/src/pages/HotelManager/HotelManagerDashboard.jsx
```

**Then edit**:
1. Change to `HotelManagerDashboard`
2. Import `hotelBookingAPI`
3. Replace all API calls
4. Add check-in/check-out buttons
5. Update labels

### Step 3: Create Tour Guide Page (2-3 hours)

```bash
cp /workspace/frontend/src/pages/EventManager/EventManagerDashboard.jsx \
   /workspace/frontend/src/pages/TourGuide/TourGuideDashboard.jsx
```

**Then edit**:
1. Change to `TourGuideDashboard`
2. Import `tourGuideBookingAPI`
3. Replace all API calls
4. Add start/complete trip buttons
5. Update labels

### Step 4: Create Tourist Page (3-4 hours)

This one is UNIQUE - create from scratch or use a simpler template.

**Key features**:
```jsx
const TouristDashboard = () => {
  const [allBookings, setAllBookings] = useState([]);
  
  // Fetch from all 4 APIs
  useEffect(() => {
    const fetchAll = async () => {
      const [food, events, hotels, tours] = await Promise.all([
        foodBookingAPI.getTouristBookings(),
        eventBookingAPI.getTouristBookings(),
        hotelBookingAPI.getTouristBookings(),
        tourGuideBookingAPI.getTouristBookings()
      ]);
      
      // Combine all bookings
      const combined = [
        ...food.data.bookings.map(b => ({...b, type: 'food'})),
        ...events.data.bookings.map(b => ({...b, type: 'event'})),
        ...hotels.data.bookings.map(b => ({...b, type: 'hotel'})),
        ...tours.data.bookings.map(b => ({...b, type: 'tour'}))
      ];
      
      setAllBookings(combined);
    };
    
    fetchAll();
  }, []);
  
  // Show unified list
  return (
    <div>
      {/* Show all bookings with type badges */}
    </div>
  );
};
```

---

## ✅ FINAL CHECKLIST

After creating all pages, verify:

- [ ] Each page file exists in correct location
- [ ] Each page has correct component name
- [ ] Each page imports correct API (foodBookingAPI, etc.)
- [ ] Each page has unique route (/food-provider/dashboard, etc.)
- [ ] Routes are protected by role
- [ ] Users can only access their own dashboard
- [ ] All dashboards show correct data
- [ ] Accept/Reject buttons work
- [ ] Search and filter work
- [ ] Booking details modal works

---

## 📊 SUMMARY

**Total Dashboard Pages Needed: 6**

| Role | Page File | Status |
|------|-----------|--------|
| Event Manager | EventManagerDashboard.jsx | ✅ Done |
| Food Provider | FoodProviderDashboard.jsx | ⚠️ Need |
| Hotel Manager | HotelManagerDashboard.jsx | ⚠️ Need |
| Tour Guide | TourGuideDashboard.jsx | ⚠️ Need |
| Tourist | TouristDashboard.jsx | ⚠️ Need |
| Admin | AdminDashboard.jsx | ✅ Done |

**Estimated Time**: 10-14 hours for all 4 remaining pages

**Template Ready**: EventManagerDashboard.jsx can be copied and customized!

---

## 🎯 NEXT ACTION

1. **Create** 4 new separate page files
2. **Copy** EventManagerDashboard.jsx as starting point
3. **Customize** each for specific role
4. **Test** each dashboard with real data
5. **Done!** ✅

All backends APIs are ready and waiting! 🚀