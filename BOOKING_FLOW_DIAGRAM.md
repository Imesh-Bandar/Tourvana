# Provider Booking System - Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Tourist   │  │  Provider   │  │    Admin    │        │
│  │   Pages     │  │   Pages     │  │    Pages    │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│         │                │                │                  │
│         └────────────────┴────────────────┘                  │
│                        │                                     │
│                  ┌─────▼─────┐                              │
│                  │  API Hook  │                              │
│                  └─────┬─────┘                              │
└─────────────────────────┼───────────────────────────────────┘
                          │
                    HTTP/HTTPS
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                        BACKEND                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Express Routes                      │   │
│  │  /api/v1/provider-bookings  |  /api/v1/notifications│   │
│  └────────────────┬────────────────────────────────────┘   │
│                   │                                          │
│  ┌────────────────▼────────────────┐                        │
│  │        Controllers               │                        │
│  │  - ProviderBookingController     │                        │
│  │  - NotificationController        │                        │
│  └────────────────┬────────────────┘                        │
│                   │                                          │
│  ┌────────────────▼────────────────┐                        │
│  │           Models                 │                        │
│  │  - ProviderBooking               │                        │
│  │  - Notification                  │                        │
│  │  - User                          │                        │
│  └────────────────┬────────────────┘                        │
└───────────────────┼─────────────────────────────────────────┘
                    │
                    ▼
            ┌───────────────┐
            │   MongoDB     │
            │   Database    │
            └───────────────┘
```

---

## Tourist User Journey

```
START
  │
  ▼
┌─────────────────┐
│   Home Page     │ Browse categories
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Provider List   │ Search & Filter
│     Page        │ - Location
└────────┬────────┘ - Rating
         │          - Price
         ▼
┌─────────────────┐
│ Provider Details│ View Information
│      Page       │ - Bio/Description
└────────┬────────┘ - Specializations
         │          - Contact
         │          - Pricing
         ▼
     "Book Now"
         │
         ▼
┌─────────────────┐
│ Create Booking  │ Fill Form
│      Page       │ - Contact Info
└────────┬────────┘ - Booking Details
         │          - Special Requests
         │
         ▼
    Submit Booking
         │
         ▼
┌─────────────────┐
│  Confirmation   │ Success Message
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│Tourist Dashboard│ View Bookings
│  "My Bookings"  │ - Track Status
└────────┬────────┘ - Cancel if needed
         │          - View Responses
         │
         ▼
┌─────────────────┐
│ Get Notification│ When status changes
└─────────────────┘
         │
         ▼
       END
```

---

## Provider User Journey

```
START
  │
  ▼
┌─────────────────┐
│Provider Dashboard│ Login
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│"Bookings & Orders"│ View Statistics
│      Tab         │ - Total: 100
└────────┬────────┘ - Pending: 15
         │          - Approved: 60
         │          - etc.
         ▼
┌─────────────────┐
│ Get Notification│ "New Booking Request"
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ View Booking    │ See Details
│    Request      │ - Tourist Info
└────────┬────────┘ - Date/Time
         │          - Special Requests
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌────────┐
│Approve │ │Reject  │
└───┬────┘ └───┬────┘
    │          │
    ▼          ▼
Add Message & Price
    │          │
    └────┬─────┘
         ▼
┌─────────────────┐
│  Update Status  │ Booking Updated
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│Send Notification│ To Tourist
│   to Tourist    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│Track All Bookings│ Filter by Status
└─────────────────┘
         │
         ▼
       END
```

---

## Booking Status Flow

```
┌──────────────┐
│    CREATE    │ Tourist submits booking
│   BOOKING    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   PENDING    │◄──── Initial Status
└──────┬───────┘
       │
       │ Provider Reviews
       │
   ┌───┴───┐
   │       │
   ▼       ▼
┌────────┐ ┌────────┐
│APPROVED│ │REJECTED│
└───┬────┘ └───┬────┘
    │          │
    │          └──────► END (No refund needed)
    │
    │ Tourist can cancel anytime
    │ before service starts
    │
    ▼
┌────────────┐
│ CANCELLED  │◄──── Tourist cancels
└─────┬──────┘
      │
      └──────► END (Refund if applicable)
      
    OR
    
    ▼
┌────────────┐
│ COMPLETED  │◄──── Service finished
└────────────┘
      │
      ▼
    END
```

---

## Database Relationship Diagram

```
┌─────────────────────────┐
│         User            │
│  ─────────────────────  │
│  _id: ObjectId          │
│  name: String           │
│  email: String          │
│  primary_role: String   │
│  roles: {...}           │
└───────┬─────────────────┘
        │
        │ 1:N
        │
        ├────────────────────────────┐
        │                            │
        ▼                            ▼
┌─────────────────────────┐  ┌─────────────────────────┐
│   ProviderBooking       │  │     Notification        │
│  ─────────────────────  │  │  ─────────────────────  │
│  _id: ObjectId          │  │  _id: ObjectId          │
│  tourist_id: ObjectId ──┼──┼──┤user_id: ObjectId     │
│  provider_id: ObjectId ─┼──┘  │  type: String         │
│  provider_type: String  │     │  title: String        │
│  booking_date: Date     │     │  message: String      │
│  status: String         │     │  booking_id: ObjectId │
│  contact_info: {...}    │     │  is_read: Boolean     │
│  service_details: {...} │     │  metadata: Mixed      │
│  prices: {...}          │     └───────────────────────┘
└─────────────────────────┘
```

---

## API Request Flow

### Creating a Booking

```
TOURIST CLIENT
     │
     │ POST /api/v1/provider-bookings
     │ Headers: { Authorization: Bearer TOKEN }
     │ Body: { provider_id, booking_date, ... }
     │
     ▼
SERVER (Express)
     │
     ├─► Middleware: verifyToken()
     │   └─► Extract user from JWT
     │
     ├─► Controller: createBooking()
     │   ├─► Validate provider exists
     │   ├─► Validate provider_type matches
     │   ├─► Create ProviderBooking document
     │   ├─► Save to MongoDB
     │   │
     │   ├─► Create Notification for provider
     │   │   ├─► type: "booking_request"
     │   │   ├─► booking_id: new booking
     │   │   └─► Save to MongoDB
     │   │
     │   └─► Populate tourist & provider details
     │
     ▼
RESPONSE
     │
     │ 201 Created
     │ {
     │   success: true,
     │   message: "Booking created successfully",
     │   data: { booking details }
     │ }
     │
     ▼
TOURIST CLIENT
     │
     ├─► Show success message
     └─► Redirect to dashboard
```

### Approving a Booking

```
PROVIDER CLIENT
     │
     │ PUT /api/v1/provider-bookings/:id/approve
     │ Headers: { Authorization: Bearer TOKEN }
     │ Body: { provider_response, final_price }
     │
     ▼
SERVER (Express)
     │
     ├─► Middleware: verifyToken()
     │   └─► Extract provider from JWT
     │
     ├─► Controller: approveBooking()
     │   ├─► Find booking by ID
     │   ├─► Verify provider owns booking
     │   ├─► Check status is "pending"
     │   ├─► Update booking:
     │   │   ├─► status = "approved"
     │   │   ├─► provider_response
     │   │   ├─► final_price (if provided)
     │   │   └─► response_date = now
     │   │
     │   ├─► Create Notification for tourist
     │   │   ├─► type: "booking_approved"
     │   │   ├─► booking_id: booking._id
     │   │   └─► Save to MongoDB
     │   │
     │   └─► Return updated booking
     │
     ▼
RESPONSE
     │
     │ 200 OK
     │ {
     │   success: true,
     │   message: "Booking approved successfully",
     │   data: { updated booking }
     │ }
     │
     ▼
PROVIDER CLIENT
     │
     └─► Update UI with new status
```

---

## Frontend State Flow

### Provider Listing Page

```
Component Mount
     │
     ▼
Initialize State
     │
     ├─► filters = { type, location, rating, ... }
     ├─► providers = []
     ├─► loading = true
     └─► pagination = {}
     │
     ▼
useEffect()
     │
     ├─► Call API: searchProviders(filters)
     │
     ▼
API Response
     │
     ├─► providers = response.data
     ├─► pagination = response.pagination
     └─► loading = false
     │
     ▼
Render UI
     │
     ├─► Show provider cards
     ├─► Show filters
     └─► Show pagination
     │
     ▼
User Interactions
     │
     ├─► Change Filter
     │   └─► Update filters state
     │       └─► Call API again
     │
     ├─► Click Provider Card
     │   └─► Navigate to /providers/:id
     │
     └─► Change Page
         └─► Call API with new page number
```

### Booking Management Component

```
Component Mount (Tourist)
     │
     ▼
Initialize State
     │
     ├─► bookings = []
     ├─► filter = "all"
     └─► loading = true
     │
     ▼
useEffect()
     │
     ├─► Call API: getTouristBookings(filter)
     │
     ▼
API Response
     │
     ├─► bookings = response.data
     └─► loading = false
     │
     ▼
Render UI
     │
     ├─► Show status tabs
     ├─► Show booking cards
     └─► Show action buttons
     │
     ▼
User Interactions
     │
     ├─► Change Tab/Filter
     │   └─► Update filter state
     │       └─► Call API with new filter
     │
     └─► Cancel Booking
         ├─► Show confirmation
         ├─► Call API: cancelBooking(id)
         └─► Refresh booking list
```

---

## Notification System Flow

```
Booking Event Occurs
     │
     │ (Create, Approve, Reject, Cancel)
     │
     ▼
Backend Controller
     │
     ├─► Call createNotification()
     │   │
     │   ├─► Determine recipient
     │   │   (provider for new bookings,
     │   │    tourist for responses)
     │   │
     │   ├─► Set notification type
     │   ├─► Create title & message
     │   ├─► Link to booking_id
     │   └─► Save to database
     │
     ▼
Notification Created
     │
     └─► Stored in MongoDB
         │
         ▼
User Checks Dashboard
     │
     ├─► Call API: getUserNotifications()
     │
     ▼
Display Notifications
     │
     ├─► Show unread count badge
     ├─► List notifications
     └─► Mark as read on click
```

---

## Error Handling Flow

```
API Request
     │
     ▼
Backend Receives
     │
     ├─► Authentication Check
     │   └─► FAIL? → 401 Unauthorized
     │
     ├─► Authorization Check
     │   └─► FAIL? → 403 Forbidden
     │
     ├─► Validation Check
     │   └─► FAIL? → 400 Bad Request
     │
     ├─► Database Operation
     │   └─► FAIL? → 500 Internal Error
     │
     └─► SUCCESS → 200/201 Response
     │
     ▼
Frontend Receives
     │
     ├─► Success (200/201)
     │   └─► Update UI
     │       └─► Show success message
     │
     └─► Error (4xx/5xx)
         └─► Show error message
             └─► Keep form data
                 └─► Allow retry
```

---

## Security & Authorization Flow

```
API Request with JWT
     │
     ▼
verifyToken Middleware
     │
     ├─► Extract token from:
     │   ├─► Cookie (auth_token)
     │   └─► Header (Bearer TOKEN)
     │
     ├─► Verify JWT signature
     │   └─► FAIL? → 401 Unauthorized
     │
     ├─► Extract user_id from token
     │
     ├─► Query database for user
     │   └─► NOT FOUND? → 404 Not Found
     │
     ├─► Check if user is active
     │   └─► NOT ACTIVE? → 403 Forbidden
     │
     └─► SUCCESS: Attach user to req.user
     │
     ▼
Controller Function
     │
     ├─► Check user role/permissions
     │   │
     │   ├─► Tourist accessing provider bookings?
     │   │   └─► BLOCK
     │   │
     │   ├─► Provider accessing others' bookings?
     │   │   └─► BLOCK
     │   │
     │   └─► User accessing own data?
     │       └─► ALLOW
     │
     └─► Process request
```

---

## Complete Booking Lifecycle

```
TOURIST                 SYSTEM                  PROVIDER
   │                      │                        │
   │  Browse & Search     │                        │
   ├──────────────────────►                        │
   │                      │                        │
   │  Select Provider     │                        │
   ├──────────────────────►                        │
   │                      │                        │
   │  Create Booking      │                        │
   ├──────────────────────►                        │
   │                      │                        │
   │                      │  Save Booking          │
   │                      ├───────────┐            │
   │                      │           │            │
   │                      │◄──────────┘            │
   │                      │                        │
   │                      │  Create Notification   │
   │                      ├───────────────────────►│
   │                      │                        │
   │  Success Message     │                        │  Receive Notification
   │◄─────────────────────┤                        │
   │                      │                        │
   │                      │                        │  Review Booking
   │                      │                        ├──────┐
   │                      │                        │      │
   │                      │                        │◄─────┘
   │                      │                        │
   │                      │  Approve/Reject        │
   │                      │◄───────────────────────┤
   │                      │                        │
   │                      │  Update Booking        │
   │                      ├───────────┐            │
   │                      │           │            │
   │                      │◄──────────┘            │
   │                      │                        │
   │                      │  Create Notification   │
   │◄─────────────────────┤                        │
   │                      │                        │
   │  Receive Notification│                        │
   ├──────────┐           │                        │
   │          │           │                        │
   │◄─────────┘           │                        │
   │                      │                        │
   │  View Updated Status │                        │
   ├──────────────────────►                        │
   │                      │                        │
   │                      │  Fetch Booking         │
   │                      ├───────────┐            │
   │                      │           │            │
   │                      │◄──────────┘            │
   │                      │                        │
   │  Show Details        │                        │
   │◄─────────────────────┤                        │
   │                      │                        │
   ▼                      ▼                        ▼
```

---

## File Organization Diagram

```
/workspace
│
├── backend/
│   └── src/
│       ├── models/
│       │   ├── Booking/
│       │   │   └── ProviderBooking.model.js ✅
│       │   └── Notification/
│       │       └── Notification.model.js ✅
│       │
│       ├── controller/
│       │   ├── booking/
│       │   │   └── ProviderBookingController.js ✅
│       │   └── notification/
│       │       └── NotificationController.js ✅
│       │
│       ├── routes/
│       │   ├── Booking/
│       │   │   └── ProviderBookingRoutes.js ✅
│       │   └── Notification/
│       │       └── NotificationRoutes.js ✅
│       │
│       └── middleware/
│           └── Auth/
│               └── Verfiytoken.js (existing)
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── Providers/
        │   │   ├── ProviderListingPage.jsx ✅
        │   │   └── ProviderDetailsPage.jsx ✅
        │   ├── Booking/
        │   │   └── CreateBookingPage.jsx ✅
        │   └── Profile/
        │       ├── TouristProfile.jsx (updated) ✅
        │       └── TourGuideProfile.jsx (updated) ✅
        │
        ├── components/
        │   └── Booking/
        │       └── BookingManagement.jsx ✅
        │
        ├── hooks/
        │   └── useAPI.js (existing, used)
        │
        └── services/
            └── api.js (existing, used)
```

---

*This diagram provides a visual representation of the booking system's architecture, data flow, and component relationships.*