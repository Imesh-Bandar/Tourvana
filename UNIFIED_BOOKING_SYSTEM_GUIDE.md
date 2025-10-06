# Unified Booking System - Complete Integration Guide

## 🎯 Problem Solved

**Issue**: All bookings were going to a generic `ProviderBooking` collection instead of specific booking collections.

**Solution**: Created a unified booking system that:
- ✅ Routes new bookings to correct collections based on booking type
- ✅ Retrieves bookings from ALL collections (including existing ProviderBooking)
- ✅ Shows unified dashboard for tourists and providers
- ✅ Provides role-based actions across all booking types
- ✅ Maintains backward compatibility with existing bookings

## 📊 Booking Collections Overview

### Active Collections
| Collection Name | Model | Booking Type | Status |
|----------------|-------|--------------|--------|
| `touriguidebookings` | TourGuideBooking | tour_guide | ✅ Active |
| `foodmenubookings` | FoodMenuBooking | food_menu | ✅ Active |
| `foodpackagebookings` | FoodPackageBooking | food_package | ✅ Active |
| `eventticketbookings` | EventTicketBooking | event_ticket | ✅ Active |
| `providerbookings` | ProviderBooking | provider/legacy | ✅ Included |

### Collection Routing Logic
```javascript
// New bookings are routed based on:
1. booking_type parameter (if provided)
2. provider_type parameter (fallback)
3. provider.primary_role (fallback)

// Examples:
booking_type: 'tour_guide' → TourGuideBooking collection
booking_type: 'food_menu' → FoodMenuBooking collection
provider_type: 'food_provider' → FoodMenuBooking collection (default)
provider_type: 'event_manager' → EventTicketBooking collection
```

## 🚀 API Endpoints

### Dashboard Endpoints
```http
# Tourist Dashboard - Shows ALL bookings from ALL collections
GET /api/v1/unified-bookings/tourist/dashboard
Authorization: Bearer <token>

# Provider Dashboard - Shows bookings they need to manage
GET /api/v1/unified-bookings/provider/dashboard  
Authorization: Bearer <token>

# All Tourist Bookings with Filtering
GET /api/v1/unified-bookings/tourist/all?status=pending&booking_type=tour_guide
Authorization: Bearer <token>

# All Provider Bookings with Filtering
GET /api/v1/unified-bookings/provider/all?status=pending
Authorization: Bearer <token>
```

### Booking Creation (Smart Router)
```http
# Create booking in correct collection automatically
POST /api/v1/booking-router/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "provider_id": "provider_user_id",
  "booking_type": "tour_guide", // Optional: overrides provider_type
  "provider_type": "tour_guide", // Used if booking_type not provided
  "booking_date": "2024-01-15",
  "number_of_people": 4,
  "contact_name": "John Doe",
  "contact_email": "john@example.com",
  "contact_phone": "+1234567890",
  "special_requests": "Vegetarian meals",
  "estimated_price": 500,
  "final_price": 500
  // ... other booking-specific fields
}
```

### Universal Booking Actions
```http
# Works with ALL booking types and collections
PUT /api/v1/booking-actions/:bookingType/:bookingId/:action
Authorization: Bearer <token>

# Examples:
PUT /api/v1/booking-actions/tour_guide/booking123/accept
PUT /api/v1/booking-actions/food_menu/booking456/reject
PUT /api/v1/booking-actions/provider/booking789/confirm
PUT /api/v1/booking-actions/event_ticket/booking101/checkin
```

### Migration Endpoint
```http
# Migrate existing ProviderBookings to specific collections
POST /api/v1/booking-router/migrate
Authorization: Bearer <token>
```

## 🎨 Frontend Integration

### Updated BookingDashboard Component
The dashboard automatically:
- Detects user role (tourist vs provider)
- Fetches bookings from ALL collections
- Shows appropriate actions based on booking type and status
- Handles legacy ProviderBooking entries

### Usage Example
```jsx
import BookingDashboard from './components/BookingDashboard';

function MyBookingsPage() {
  return (
    <div>
      <BookingDashboard />
    </div>
  );
}
```

### Supported Booking Types in Frontend
```javascript
const bookingTypes = {
  'tour_guide': { icon: '🗺️', label: 'Tour Guide' },
  'food_menu': { icon: '🍽️', label: 'Food Menu' },
  'food_package': { icon: '🍱', label: 'Food Package' },
  'event_ticket': { icon: '🎫', label: 'Event Ticket' },
  'food_provider': { icon: '🍽️', label: 'Food Service' },
  'event_manager': { icon: '🎫', label: 'Event Service' },
  'hotel_manager': { icon: '🏨', label: 'Hotel Service' },
  'provider': { icon: '🏢', label: 'Provider Service' }
};
```

### Supported Statuses
```javascript
const statuses = {
  'pending': 'bg-yellow-100 text-yellow-800',
  'accepted': 'bg-blue-100 text-blue-800',
  'approved': 'bg-blue-100 text-blue-800', // ProviderBooking
  'confirmed': 'bg-green-100 text-green-800',
  'rejected': 'bg-red-100 text-red-800',
  'cancelled': 'bg-gray-100 text-gray-800',
  'completed': 'bg-purple-100 text-purple-800'
};
```

## 🔄 Booking Flow Examples

### Tourist Booking Flow
1. **Tourist creates booking** → Smart router determines collection
2. **Booking saved** → Correct collection (e.g., TourGuideBooking)
3. **Provider notified** → Email sent to provider
4. **Provider views dashboard** → Sees booking from all collections
5. **Provider takes action** → Universal action handler
6. **Status updated** → Real-time dashboard update
7. **Tourist sees update** → Unified tourist dashboard

### Provider Management Flow
1. **Provider logs in** → Role detected automatically
2. **Dashboard loads** → Bookings from ALL collections shown
3. **Provider filters** → By status, type, date
4. **Provider acts** → Accept/Reject/Confirm/Cancel
5. **System updates** → All collections and notifications
6. **Statistics updated** → Revenue and booking counts

## 🎛️ Action Availability Matrix

| Booking Type | Tourist Actions | Provider Actions |
|-------------|----------------|------------------|
| **tour_guide** | Cancel | Accept, Reject, Confirm, Cancel |
| **food_menu** | Cancel | Accept, Reject, Confirm, Update Status, Cancel |
| **food_package** | Cancel | Accept, Reject, Confirm, Update Status, Cancel |
| **event_ticket** | Cancel | Accept, Reject, Confirm, Check-in, Cancel |
| **provider (legacy)** | Cancel | Accept, Reject, Confirm, Cancel |

### Status Transitions
```
Tour Guide: pending → confirmed → in_progress → completed
Food: pending → accepted → confirmed → preparing → ready → delivered → completed  
Events: pending → accepted → confirmed → checked_in → completed
Provider: pending → approved → completed
```

## 📱 Dashboard Features

### Tourist Dashboard
- **Unified View**: All bookings from all collections
- **Statistics**: Spending by category, booking counts
- **Filtering**: By status, type, date range
- **Actions**: Cancel bookings, view details
- **Real-time Updates**: Status changes reflected immediately

### Provider Dashboard  
- **Role-based View**: Only relevant bookings shown
- **Business Intelligence**: Revenue tracking, booking stats
- **Action Management**: Accept, reject, confirm bookings
- **Status Updates**: Operational status management
- **Customer Communication**: Built-in messaging

## 🔧 Technical Implementation

### Backend Architecture
```
backend/src/
├── models/Booking/
│   ├── TourGuideBooking.model.js ✅
│   ├── FoodMenuBooking.model.js ✅
│   ├── FoodPackageBooking.model.js ✅
│   ├── EventTicketBooking.model.js ✅
│   └── ProviderBooking.model.js ✅ (legacy, included)
├── controller/booking/
│   ├── UnifiedBookingController.js ✅ (queries all collections)
│   ├── BookingActionController.js ✅ (universal actions)
│   └── BookingRouterController.js ✅ (smart routing)
└── routes/Booking/
    ├── UnifiedBookingRoutes.js ✅
    ├── BookingActionRoutes.js ✅
    └── BookingRouterRoutes.js ✅
```

### Database Queries
The system efficiently queries all collections in parallel:
```javascript
// Example: Tourist dashboard query
const [tourBookings, foodMenuBookings, foodPackageBookings, 
       eventBookings, providerBookings] = await Promise.all([
  TourGuideBooking.find({ tourist_id }).populate(...),
  FoodMenuBooking.find({ tourist_id }).populate(...),
  FoodPackageBooking.find({ tourist_id }).populate(...),
  EventTicketBooking.find({ tourist_id }).populate(...),
  ProviderBooking.find({ tourist_id }).populate(...)
]);
```

## 🧪 Testing

### Test Server
```bash
cd backend
node test-unified-booking-system.js
```

### Test Endpoints
- `GET /test` - System status and available endpoints
- `GET /test/collections` - Collection counts and status
- `GET /test/recent-bookings` - Recent bookings from all collections

### Verification Steps
1. ✅ All collections are accessible
2. ✅ Existing ProviderBookings are included
3. ✅ New bookings route to correct collections
4. ✅ Actions work across all booking types
5. ✅ Dashboards show unified view
6. ✅ Statistics aggregate correctly

## 🚀 Deployment

### Environment Setup
```bash
# Backend
cd backend
npm install
node test-unified-booking-system.js

# Frontend  
cd frontend
npm install
npm run dev
```

### Production Configuration
```javascript
// Update your main server.js to include:
app.use('/api/v1/unified-bookings', unifiedBookingRoutes);
app.use('/api/v1/booking-actions', bookingActionRoutes);
app.use('/api/v1/booking-router', bookingRouterRoutes);
```

## 📋 Migration Guide

### For Existing Systems
1. **Keep existing ProviderBooking collection** - No data loss
2. **Add new routes** - Unified booking routes
3. **Update frontend** - Use new BookingDashboard component
4. **Optional migration** - Use `/api/v1/booking-router/migrate`

### Migration Command
```http
POST /api/v1/booking-router/migrate
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "data": {
    "total_bookings": 150,
    "migrated": 145,
    "errors": 5,
    "remaining": 5
  }
}
```

## 🎯 Key Benefits

### For Tourists
- **Single Dashboard**: All bookings in one place
- **Consistent Experience**: Same interface for all booking types
- **Real-time Updates**: Live status tracking
- **Easy Management**: Simple actions across all bookings

### For Providers  
- **Unified Management**: All booking types in one dashboard
- **Business Intelligence**: Revenue and performance tracking
- **Efficient Workflow**: Streamlined accept/reject process
- **Customer Communication**: Built-in messaging system

### For Platform
- **Scalability**: Handles multiple booking types efficiently
- **Maintainability**: Unified codebase for all bookings
- **Flexibility**: Easy to add new booking types
- **Performance**: Optimized queries and indexing

## 🔍 Troubleshooting

### Common Issues

1. **Bookings not showing in dashboard**
   - Check user authentication token
   - Verify user role in database
   - Check API endpoint responses

2. **Actions not working**
   - Verify booking ownership
   - Check booking status allows action
   - Ensure proper booking type parameter

3. **Statistics not updating**
   - Check aggregation queries
   - Verify collection names
   - Refresh dashboard data

### Debug Commands
```bash
# Check collections
curl http://localhost:8087/test/collections

# Check recent bookings  
curl http://localhost:8087/test/recent-bookings

# Test dashboard endpoint
curl -H "Authorization: Bearer <token>" \
     http://localhost:8087/api/v1/unified-bookings/tourist/dashboard
```

## 📞 Support

The unified booking system is now fully operational and provides:
- ✅ Complete backward compatibility
- ✅ All existing bookings accessible
- ✅ New bookings properly routed
- ✅ Unified dashboard experience
- ✅ Role-based action management

Your booking system now works seamlessly across all booking types while maintaining all existing data!