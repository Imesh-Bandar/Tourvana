# 🏗️ Tourvana Booking System - Complete Architecture

## 🎯 System Overview Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER INTERFACES                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Tourist    │  │Food Provider │  │Event Manager │  │Hotel Manager │  │
│  │  Dashboard   │  │  Dashboard   │  │  Dashboard   │  │  Dashboard   │  │
│  │              │  │              │  │              │  │              │  │
│  │ • All Bkgs   │  │ • Orders     │  │ • Bookings   │  │ • Bookings   │  │
│  │ • Food       │  │ • Menu Items │  │ • Events     │  │ • Rooms      │  │
│  │ • Events     │  │ • Categories │  │ • Tickets    │  │ • Packages   │  │
│  │ • Hotels     │  │ • Analytics  │  │ • Check-in   │  │ • Check-in   │  │
│  │ • Tours      │  │              │  │              │  │ • Calendar   │  │
│  │ • Reviews    │  │              │  │              │  │              │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                                              │
│  ┌──────────────┐  ┌──────────────────────────────────────────────────┐   │
│  │ Tour Guide   │  │              Admin Dashboard                      │   │
│  │  Dashboard   │  │                                                   │   │
│  │              │  │  • User Management                                │   │
│  │ • Bookings   │  │  • Provider Approval                             │   │
│  │ • Trips      │  │  • System Stats                                  │   │
│  │ • Packages   │  │  • Reports                                       │   │
│  │ • Gallery    │  │                                                   │   │
│  │ • Itinerary  │  │                                                   │   │
│  └──────────────┘  └──────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                      ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (React + Tailwind)                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                     API Service Layer (api.js)                        │ │
│  │                                                                       │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │ │
│  │  │ foodBooking  │  │eventBooking  │  │hotelBooking  │             │ │
│  │  │     API      │  │     API      │  │     API      │             │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘             │ │
│  │                                                                       │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │ │
│  │  │  tourGuide   │  │     auth     │  │    search    │             │ │
│  │  │ BookingAPI   │  │     API      │  │     API      │             │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘             │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                       Context & State Management                       │ │
│  │                                                                       │ │
│  │  ┌────────────────────────────────────────────────────────────────┐ │ │
│  │  │  AuthContext: User state, Login/Logout, Token management      │ │ │
│  │  │  • localStorage persistence                                    │ │ │
│  │  │  • Auto-login on reload                                        │ │ │
│  │  └────────────────────────────────────────────────────────────────┘ │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                      ↕ HTTP/REST
┌─────────────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Node.js + Express)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                          Middleware Stack                              │ │
│  │  CORS → Helmet → JWT Auth → Rate Limiter → Body Parser               │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                            API Routes                                  │ │
│  │                                                                       │ │
│  │  /api/v1/auth             • Login, Register, Me                      │ │
│  │  /api/v1/food/bookings    • Food order management                    │ │
│  │  /api/v1/events/bookings  • Event ticket management                  │ │
│  │  /api/v1/hotels/bookings  • Hotel room management                    │ │
│  │  /api/v1/tours/bookings   • Tour guide management                    │ │
│  │  /api/v1/search           • Provider search & filters                │ │
│  │  /api/v1/admin            • Admin operations                         │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                           Controllers                                  │ │
│  │                                                                       │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │ │
│  │  │ foodBooking  │  │eventBooking  │  │hotelBooking  │              │ │
│  │  │ Controller   │  │ Controller   │  │ Controller   │              │ │
│  │  │              │  │              │  │              │              │ │
│  │  │ • Create     │  │ • Create     │  │ • Create     │              │ │
│  │  │ • Update     │  │ • Update     │  │ • Update     │              │ │
│  │  │ • Cancel     │  │ • Check-in   │  │ • Check-in   │              │ │
│  │  │ • Review     │  │ • Cancel     │  │ • Check-out  │              │ │
│  │  │ • Get All    │  │ • Review     │  │ • Cancel     │              │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘              │ │
│  │                                                                       │ │
│  │  ┌──────────────┐  ┌──────────────┐                                │ │
│  │  │ tourGuide    │  │     Auth     │                                │ │
│  │  │ Controller   │  │  Controller  │                                │ │
│  │  │              │  │              │                                │ │
│  │  │ • Create     │  │ • Login      │                                │ │
│  │  │ • Start      │  │ • Register   │                                │ │
│  │  │ • Complete   │  │ • GetUser    │                                │ │
│  │  │ • Cancel     │  │ • Verify     │                                │ │
│  │  │ • Review     │  │              │                                │ │
│  │  └──────────────┘  └──────────────┘                                │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                        Business Logic                                  │ │
│  │                                                                       │ │
│  │  • Booking validation                                                │ │
│  │  • Status management                                                 │ │
│  │  • Refund calculation (time-based policies)                         │ │
│  │  • Review aggregation                                                │ │
│  │  • Email notifications                                               │ │
│  │  • Availability checking                                             │ │
│  │  • Price calculations                                                │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                          Data Models (Mongoose)                        │ │
│  │                                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────┐   │ │
│  │  │  FoodBooking Model                                           │   │ │
│  │  │  • items[], package_id, delivery_address                     │   │ │
│  │  │  • service_type: delivery/pickup/catering/dine-in            │   │ │
│  │  │  • Status: pending → confirmed → preparing → ready →         │   │ │
│  │  │    out_for_delivery → delivered → completed                  │   │ │
│  │  └──────────────────────────────────────────────────────────────┘   │ │
│  │                                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────┐   │ │
│  │  │  EventBooking Model                                          │   │ │
│  │  │  • event_id, ticket_numbers[], attendees[]                   │   │ │
│  │  │  • QR codes, check-in tracking                               │   │ │
│  │  │  • Status: pending → confirmed → checked_in → completed      │   │ │
│  │  └──────────────────────────────────────────────────────────────┘   │ │
│  │                                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────┐   │ │
│  │  │  HotelRoomBooking Model                                      │   │ │
│  │  │  • rooms[] or package_id, check-in/out dates                 │   │ │
│  │  │  • guests[], primary_guest, room_preferences                 │   │ │
│  │  │  • Status: pending → confirmed → checked_in → checked_out    │   │ │
│  │  │  • Cancellation charges calculation                          │   │ │
│  │  └──────────────────────────────────────────────────────────────┘   │ │
│  │                                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────┐   │ │
│  │  │  TourGuideBooking Model                                      │   │ │
│  │  │  • trip_package_id, travelers[], custom_itinerary            │   │ │
│  │  │  • booking_type: package/custom                              │   │ │
│  │  │  • Status: pending → confirmed → in_progress → completed     │   │ │
│  │  │  • Custom quotes for custom tours                            │   │ │
│  │  └──────────────────────────────────────────────────────────────┘   │ │
│  │                                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────┐   │ │
│  │  │  TripPackage Model                                           │   │ │
│  │  │  • itinerary[], pricing, availability_dates[]                │   │ │
│  │  │  • images[], tour_type, difficulty_level                     │   │ │
│  │  │  • Group discounts, languages_offered                        │   │ │
│  │  └──────────────────────────────────────────────────────────────┘   │ │
│  │                                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────┐   │ │
│  │  │  User Model (with roles)                                     │   │ │
│  │  │  • primary_role: tourist/food_provider/event_manager/        │   │ │
│  │  │    hotel_manager/tour_guide/admin                            │   │ │
│  │  │  • roles: {} (role-specific data)                            │   │ │
│  │  └──────────────────────────────────────────────────────────────┘   │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                      ↕ MongoDB
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE (MongoDB)                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Collections:                                                                │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐         │
│  │ foodbookings     │  │ eventbookings    │  │ hotelroombookings│         │
│  │                  │  │                  │  │                  │         │
│  │ • Order data     │  │ • Ticket data    │  │ • Room data      │         │
│  │ • Items          │  │ • Attendees      │  │ • Guests         │         │
│  │ • Status         │  │ • Check-ins      │  │ • Check-in/out   │         │
│  │ • Reviews        │  │ • Reviews        │  │ • Reviews        │         │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘         │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐         │
│  │ tourguidebookings│  │ trippackages     │  │ users            │         │
│  │                  │  │                  │  │                  │         │
│  │ • Trip data      │  │ • Package info   │  │ • Auth data      │         │
│  │ • Travelers      │  │ • Itinerary      │  │ • Roles          │         │
│  │ • Status         │  │ • Images         │  │ • Profiles       │         │
│  │ • Reviews        │  │ • Pricing        │  │                  │         │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘         │
│                                                                              │
│  Indexes:                                                                    │
│  • tourist_id + createdAt (for fast user booking queries)                   │
│  • provider_id + createdAt (for fast provider queries)                      │
│  • status (for filtering)                                                    │
│  • booking_number (for quick lookup)                                        │
│  • dates (for availability checks)                                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                      ↕ SMTP
┌─────────────────────────────────────────────────────────────────────────────┐
│                           EXTERNAL SERVICES                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐         │
│  │ Email Service    │  │ Image Storage    │  │ Payment Gateway  │         │
│  │ (Nodemailer)     │  │ (File System)    │  │ (Future)         │         │
│  │                  │  │                  │  │                  │         │
│  │ • Notifications  │  │ • Food images    │  │ • Stripe         │         │
│  │ • Confirmations  │  │ • Event images   │  │ • PayPal         │         │
│  │ • Reminders      │  │ • Room images    │  │ • Wallet         │         │
│  │ • Status updates │  │ • Trip photos    │  │                  │         │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘         │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Booking Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        BOOKING LIFECYCLE                                 │
└─────────────────────────────────────────────────────────────────────────┘

     TOURIST                      SYSTEM                    PROVIDER
        │                           │                           │
        │ 1. Browse Providers       │                           │
        ├──────────────────────────>│                           │
        │                           │                           │
        │ 2. Select Item/Service    │                           │
        ├──────────────────────────>│                           │
        │                           │                           │
        │ 3. Create Booking         │                           │
        ├──────────────────────────>│                           │
        │                           │                           │
        │                           │ 4. Save to DB             │
        │                           │ Status: PENDING           │
        │                           │                           │
        │                           │ 5. Send Email             │
        │                           ├──────────────────────────>│
        │                           │                           │
        │                           │                           │ 6. View Booking
        │                           │                           │    in Dashboard
        │                           │                           │
        │                           │ 7. Accept/Reject          │
        │                           │<──────────────────────────┤
        │                           │                           │
        │                           │ 8. Update Status          │
        │                           │ Status: CONFIRMED/REJECTED│
        │                           │                           │
        │ 9. Notification           │                           │
        │<──────────────────────────┤                           │
        │                           │                           │
        │                           │                           │
        │ ════════════════ If Confirmed ════════════════        │
        │                           │                           │
        │                           │ 10. Service Progress      │
        │                           │<──────────────────────────┤
        │                           │ (preparing/in-progress)   │
        │                           │                           │
        │                           │ 11. Service Completed     │
        │                           │<──────────────────────────┤
        │                           │ Status: COMPLETED         │
        │                           │                           │
        │ 12. Notification          │                           │
        │<──────────────────────────┤                           │
        │                           │                           │
        │ 13. Add Review & Rating   │                           │
        ├──────────────────────────>│                           │
        │                           │                           │
        │                           │ 14. Update Provider       │
        │                           │    Rating                 │
        │                           ├──────────────────────────>│
        │                           │                           │
        ▼                           ▼                           ▼
```

---

## 🎨 Component Hierarchy

```
App
├── AuthProvider (Context)
│   └── AuthContext (provides: user, login, logout, isAuthenticated)
│
├── Routes
│   ├── Public Routes
│   │   ├── HomePage
│   │   ├── SignInPage
│   │   ├── SignUpPage
│   │   └── AboutPage
│   │
│   └── Protected Routes (require authentication)
│       ├── Tourist Routes
│       │   └── TouristDashboard
│       │       ├── AllBookingsTab
│       │       ├── FoodBookingsTab
│       │       ├── EventBookingsTab
│       │       ├── HotelBookingsTab
│       │       └── TourBookingsTab
│       │
│       ├── Food Provider Routes
│       │   └── FoodProviderDashboard
│       │       ├── OrdersTab
│       │       ├── MenuManagementTab
│       │       └── CategoriesTab
│       │
│       ├── Event Manager Routes
│       │   └── EventManagerDashboard
│       │       ├── BookingsTab ✅
│       │       ├── EventsManagementTab
│       │       └── TicketsTab
│       │
│       ├── Hotel Manager Routes
│       │   └── HotelManagerDashboard
│       │       ├── BookingsTab
│       │       ├── RoomsManagementTab
│       │       ├── PackagesManagementTab
│       │       └── CalendarTab
│       │
│       ├── Tour Guide Routes
│       │   └── TourGuideDashboard
│       │       ├── BookingsTab
│       │       ├── TripPackagesTab
│       │       ├── GalleryTab
│       │       └── ItineraryTab
│       │
│       └── Admin Routes
│           └── AdminDashboard ✅
│               ├── UserManagementTab
│               ├── ProviderApprovalTab
│               └── SystemStatsTab
│
└── Shared Components
    ├── StatsCard
    ├── BookingCard
    ├── BookingDetailsModal
    ├── SearchBar
    ├── FilterButtons
    └── StatusBadge
```

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                  USER INTERACTION                            │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              COMPONENT (Dashboard/Page)                      │
│  • useState for local state                                  │
│  • useEffect for data fetching                               │
│  • useContext for auth state                                 │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              API SERVICE LAYER (api.js)                      │
│  • Build request with auth token                             │
│  • Call fetch with proper headers                            │
│  • Handle response/errors                                    │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓ HTTP Request
┌─────────────────────────────────────────────────────────────┐
│              BACKEND ROUTE HANDLER                           │
│  • Verify JWT token                                          │
│  • Check user permissions                                    │
│  • Forward to controller                                     │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              CONTROLLER                                      │
│  • Validate input data                                       │
│  • Apply business logic                                      │
│  • Call model methods                                        │
│  • Send emails if needed                                     │
│  • Format response                                           │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              MODEL (Mongoose)                                │
│  • Validate data against schema                              │
│  • Execute database operations                               │
│  • Run pre/post hooks                                        │
│  • Return data                                               │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              MONGODB DATABASE                                │
│  • Store/retrieve data                                       │
│  • Execute queries with indexes                              │
│  • Return results                                            │
└─────────────────────────────────────────────────────────────┘
                           │
                           ↓ Response flows back up
┌─────────────────────────────────────────────────────────────┐
│              COMPONENT UPDATES                               │
│  • setState with new data                                    │
│  • Re-render UI                                              │
│  • Show success/error messages                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Authentication Flow

```
┌────────────────────────────────────────────────────────────┐
│                    LOGIN FLOW                               │
└────────────────────────────────────────────────────────────┘

User enters credentials
        │
        ↓
POST /api/v1/auth/login
        │
        ↓
Backend validates credentials
        │
        ├─→ Invalid → Return 401 error
        │
        └─→ Valid
            │
            ↓
        Generate JWT token
            │
            ↓
        Return {success: true, token, user}
            │
            ↓
Frontend saves to localStorage
    • localStorage.setItem('token', token)
    • localStorage.setItem('user', JSON.stringify(user))
    • AuthContext.setUser(user)
            │
            ↓
        Redirect to dashboard
            │
            ↓
    ┌─────────────────────────────────────┐
    │  On Page Reload:                    │
    │  1. Read token from localStorage    │
    │  2. Read user from localStorage     │
    │  3. Set user immediately (instant)  │
    │  4. Verify with GET /api/v1/auth/me │
    │  5. Update user if changed          │
    └─────────────────────────────────────┘
            │
            ↓
        User stays logged in! ✅
```

---

## 🔒 Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                   SECURITY STACK                             │
└─────────────────────────────────────────────────────────────┘

Layer 1: Network Security
    • HTTPS/SSL encryption
    • CORS configured for specific domains
    • Rate limiting (15 min window, 60 requests)

Layer 2: Authentication
    • JWT tokens with expiration
    • Password hashing (bcrypt)
    • Secure token storage (localStorage)

Layer 3: Authorization
    • Role-based access control
    • Resource ownership verification
    • Tourist can only see their bookings
    • Provider can only manage their bookings

Layer 4: Input Validation
    • Mongoose schema validation
    • Required field checks
    • Data type validation
    • Min/max value constraints

Layer 5: XSS & Injection Protection
    • Helmet.js security headers
    • Input sanitization
    • MongoDB query protection
    • No eval() or dangerous operations

Layer 6: API Security
    • Request body size limits
    • URL-encoded parsing limits
    • Cookie parsing with security flags
```

---

## 📈 Performance Optimizations

```
Database Level:
├── Indexes on frequent queries
│   ├── { tourist_id: 1, createdAt: -1 }
│   ├── { provider_id: 1, createdAt: -1 }
│   ├── { status: 1 }
│   └── { booking_number: 1 }
│
├── Pagination (limit 50 per page)
│
└── Selective field population
    └── Only populate needed fields

Backend Level:
├── Rate limiting
├── Response caching (future)
├── Async/await for non-blocking I/O
└── Error handling without crashes

Frontend Level:
├── API service layer (no duplication)
├── Context API (avoid prop drilling)
├── Lazy loading (future)
├── Image optimization (future)
└── localStorage for instant load
```

---

This architecture diagram shows the complete system structure from top to bottom! 🚀