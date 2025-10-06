# Universal Booking System Implementation

## Overview

I've implemented a comprehensive universal booking system that filters bookings from the `ProviderBooking` collection based on user ID and roles. This system provides a unified experience across all dashboards while maintaining role-specific functionality.

## Key Components

### 1. Enhanced ProviderBookingController (`backend/src/controller/booking/ProviderBookingController.js`)

**New Methods Added:**
- `getRoleSpecificBookings()` - Fetches bookings filtered by user role and ID
- `getDashboardStats()` - Provides role-specific statistics
- `updateBookingStatus()` - Unified booking status management

**Key Features:**
- Automatic filtering based on user role (tourist vs provider)
- Proper population of related user data
- Role-specific statistics calculation

### 2. Updated API Routes (`backend/src/routes/Booking/ProviderBookingRoutes.js`)

**New Endpoints:**
- `GET /api/v1/provider-bookings/role-specific` - Get role-based bookings
- `GET /api/v1/provider-bookings/dashboard-stats` - Get dashboard statistics
- `PUT /api/v1/provider-bookings/:id/status` - Update booking status

### 3. Enhanced API Service (`frontend/src/services/api.js`)

**Updated `bookingAPI` with:**
- `getRoleSpecificBookings()` - Unified booking fetching
- `getDashboardStats()` - Dashboard statistics
- `updateBookingStatus()` - Status management

### 4. Universal Booking Helpers (`frontend/src/utils/bookingHelpers.js`)

**Utility Functions:**
- `getUserBookings()` - Fetch user-specific bookings with stats
- `getBookingActions()` - Get role-specific action buttons
- `handleBookingAction()` - Execute booking actions
- `formatBookingForDisplay()` - Format booking data for UI
- `filterBookings()` - Client-side filtering
- `getStatusBadgeStyle()` - Status styling

### 5. Universal Booking Dashboard Hook (`frontend/src/hooks/useUniversalBookingDashboard.js`)

**Features:**
- Unified state management for all roles
- Automatic data fetching and filtering
- Role-specific action handlers
- Pagination and search functionality
- Real-time updates after actions

### 6. Universal Booking Card Component (`frontend/src/components/Booking/UniversalBookingCard.jsx`)

**Adaptive Features:**
- Role-specific information display
- Dynamic action buttons based on user role and booking status
- Compact and full view modes
- Consistent styling across all dashboards

### 7. Updated Dashboard Components

Created new universal dashboard implementations:
- `TouristDashboard_New.jsx` - Tourist-specific booking management
- `TourGuideDashboard_New.jsx` - Tour guide booking management
- `EventManagerDashboard_New.jsx` - Event manager booking management

## Role-Based Filtering Logic

### Database Level (ProviderBookingController)

```javascript
// Tourist view - shows bookings where user is the tourist
if (userRole === 'tourist') {
  filter.tourist_id = userId;
} else {
  // Provider view - shows bookings where user is the provider
  filter.provider_id = userId;
  filter.provider_type = userRole; // tour_guide, food_provider, etc.
}
```

### Frontend Level (useUniversalBookingDashboard)

The hook automatically:
1. Detects user role from AuthContext
2. Calls appropriate API endpoints
3. Formats data for role-specific display
4. Provides role-appropriate actions

## Booking Actions by Role

### Tourist Actions:
- **View Details** - Navigate to booking details page
- **Cancel** - Cancel pending/approved bookings
- **Add Review** - Review completed bookings

### Provider Actions:
- **Approve** - Approve pending bookings
- **Reject** - Reject pending bookings
- **Complete** - Mark approved bookings as completed
- **View Details** - View booking information

## Data Flow

1. **User logs in** → AuthContext provides user role and ID
2. **Dashboard loads** → useUniversalBookingDashboard hook initializes
3. **API call** → getRoleSpecificBookings with user context
4. **Backend filtering** → ProviderBooking collection filtered by role/ID
5. **Data formatting** → Booking helpers format for display
6. **UI rendering** → UniversalBookingCard adapts to role
7. **User actions** → Actions executed through unified handlers
8. **State updates** → Real-time UI updates after actions

## Usage Examples

### In any Dashboard Component:

```javascript
import useUniversalBookingDashboard from '../../hooks/useUniversalBookingDashboard.js';
import UniversalBookingCard from '../../components/Booking/UniversalBookingCard.jsx';

const MyDashboard = () => {
  const {
    bookings,
    stats,
    loading,
    filters,
    updateFilters,
    userRole,
    quickActions
  } = useUniversalBookingDashboard();

  const handleBookingAction = async (actionType, booking) => {
    if (actionType === 'approve') {
      await quickActions.approveBooking(booking, 'Approved!', finalPrice);
    }
  };

  return (
    <div>
      {bookings.map(booking => (
        <UniversalBookingCard
          key={booking._id}
          booking={booking}
          userRole={userRole}
          onAction={handleBookingAction}
        />
      ))}
    </div>
  );
};
```

## Benefits

1. **Unified Data Source** - All bookings in one collection
2. **Role-Based Security** - Automatic filtering by user context
3. **Consistent UI** - Same components work across all roles
4. **Maintainable Code** - Single implementation for all dashboards
5. **Real-time Updates** - Actions immediately reflect in UI
6. **Extensible** - Easy to add new roles or booking types

## File Structure

```
backend/
├── src/controller/booking/ProviderBookingController.js (Enhanced)
├── src/routes/Booking/ProviderBookingRoutes.js (Updated)
└── src/models/Booking/ProviderBooking.model.js (Existing)

frontend/
├── src/services/api.js (Updated bookingAPI)
├── src/utils/bookingHelpers.js (Enhanced)
├── src/hooks/useUniversalBookingDashboard.js (New)
├── src/components/Booking/UniversalBookingCard.jsx (New)
├── src/pages/Tourist/TouristDashboard_New.jsx (New)
├── src/pages/TourGuide/TourGuideDashboard_New.jsx (New)
└── src/pages/EventManager/EventManagerDashboard_New.jsx (New)
```

## Next Steps

1. **Replace existing dashboard files** with the new implementations
2. **Test the universal booking system** with different user roles
3. **Add HotelManager and FoodProvider** dashboard implementations
4. **Implement booking detail pages** referenced in navigation
5. **Add real-time notifications** for booking status changes
6. **Extend filtering options** as needed

This implementation provides a robust, scalable foundation for booking management across all user roles while maintaining security and user experience standards.