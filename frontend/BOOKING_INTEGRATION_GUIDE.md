# Frontend Booking Integration Guide

## Overview

This guide explains how to integrate the new booking system into the frontend. The system automatically filters bookings by `tourist_id` and `provider_id` through authenticated API requests.

## 🔐 How Filtering Works

### Automatic Filtering by User ID

All booking endpoints are **protected** and automatically filter by the authenticated user's ID:

- **Tourist Endpoints**: Filter by `tourist_id` (extracted from JWT token)
- **Provider Endpoints**: Filter by `provider_id` (extracted from JWT token)

**You don't need to pass user IDs** - the backend extracts them from the authentication token automatically.

## 📚 Available API Endpoints

### 1. Food Menu Bookings

```javascript
import { foodMenuBookingAPI } from '../services/api';

// Create booking (Tourist)
const booking = await foodMenuBookingAPI.createBooking({
  provider_id: 'provider_user_id',
  items: [
    {
      menu_item_id: 'item_id',
      quantity: 2,
      special_instructions: 'Extra spicy'
    }
  ],
  booking_date: '2025-10-15',
  delivery_time: '18:00',
  service_type: 'delivery',
  contact_name: 'John Doe',
  contact_email: 'john@example.com',
  contact_phone: '+1234567890',
  delivery_address: {
    street: '123 Main St',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    country: 'USA'
  }
});

// Get tourist's bookings (automatically filtered by tourist_id)
const touristBookings = await foodMenuBookingAPI.getTouristBookings({
  status: 'all', // or 'pending', 'confirmed', etc.
  page: 1,
  limit: 10
});

// Get provider's bookings (automatically filtered by provider_id)
const providerBookings = await foodMenuBookingAPI.getProviderBookings({
  status: 'pending'
});

// Provider actions
await foodMenuBookingAPI.acceptBooking(bookingId, {
  provider_response: 'Order accepted!',
  estimated_preparation_time: '30 minutes'
});

await foodMenuBookingAPI.confirmBooking(bookingId, {
  provider_response: 'Order confirmed!'
});

await foodMenuBookingAPI.rejectBooking(bookingId, {
  provider_response: 'Sorry, we are fully booked'
});

await foodMenuBookingAPI.updateStatus(bookingId, {
  status: 'preparing' // or 'ready', 'delivered', 'completed'
});
```

### 2. Food Package Bookings

```javascript
import { foodPackageBookingAPI } from '../services/api';

// Create booking (Tourist)
const booking = await foodPackageBookingAPI.createBooking({
  provider_id: 'provider_user_id',
  package_id: 'package_id',
  number_of_packages: 2,
  booking_date: '2025-10-20',
  delivery_time: '14:00',
  service_type: 'catering',
  event_type: 'birthday',
  guest_count: 50,
  contact_name: 'Jane Smith',
  contact_email: 'jane@example.com',
  contact_phone: '+1987654321',
  delivery_address: {
    street: '456 Party Ave',
    city: 'Los Angeles',
    state: 'CA',
    zipCode: '90001',
    country: 'USA'
  }
});

// Get bookings (automatically filtered)
const touristBookings = await foodPackageBookingAPI.getTouristBookings();
const providerBookings = await foodPackageBookingAPI.getProviderBookings();
```

### 3. Event Ticket Bookings

```javascript
import { eventTicketBookingAPI } from '../services/api';

// Create booking (Tourist)
const booking = await eventTicketBookingAPI.createBooking({
  event_id: 'event_id',
  number_of_tickets: 3,
  ticket_type: 'vip',
  attendees: [
    {
      name: 'John Doe',
      email: 'john@example.com',
      age: 30,
      dietary_requirements: ['vegetarian']
    },
    {
      name: 'Jane Doe',
      email: 'jane@example.com',
      age: 28
    }
  ],
  contact_name: 'John Doe',
  contact_email: 'john@example.com',
  contact_phone: '+1234567890'
});

// Get bookings (automatically filtered)
const touristBookings = await eventTicketBookingAPI.getTouristBookings();
const managerBookings = await eventTicketBookingAPI.getEventManagerBookings({
  event_id: 'specific_event_id' // Optional: filter by event
});

// Event manager actions
await eventTicketBookingAPI.acceptBooking(bookingId, {
  manager_response: 'Tickets reserved!'
});

await eventTicketBookingAPI.checkIn(bookingId, {
  confirmation_code: 'EC123ABC' // Optional
});
```

### 4. Unified Bookings (All Types)

```javascript
import { unifiedBookingAPI } from '../services/api';

// Get ALL bookings for a tourist across all types
const allBookings = await unifiedBookingAPI.getAllTouristBookings({
  status: 'all',
  booking_type: 'all', // or 'tour_guide', 'food_menu', 'food_package', 'event_ticket'
  page: 1,
  limit: 20,
  sort_by: 'createdAt'
});

// Response includes:
// {
//   bookings: [...],
//   statistics: {
//     total: 15,
//     by_type: { tour_guide: 3, food_menu: 5, ... },
//     by_status: { pending: 2, confirmed: 8, ... }
//   },
//   pagination: { currentPage: 1, totalPages: 1, totalCount: 15 }
// }

// Get booking statistics
const stats = await unifiedBookingAPI.getTouristStatistics({
  start_date: '2025-01-01',
  end_date: '2025-12-31'
});

// Get ALL bookings for a provider (auto-filtered by role)
const providerBookings = await unifiedBookingAPI.getAllProviderBookings({
  status: 'pending'
});
```

## 🎨 Adding Booking Buttons to Service Cards

### Example: Food Menu Item Card

```jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { foodMenuBookingAPI } from '../services/api';
import { toast } from 'react-hot-toast';

const FoodMenuItemCard = ({ item, providerId }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const handleBookNow = async () => {
    try {
      setLoading(true);
      
      // Navigate to booking form with pre-filled data
      navigate('/book-food-menu', {
        state: {
          menuItem: item,
          providerId: providerId
        }
      });
    } catch (error) {
      toast.error('Error initiating booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <img src={item.image_url} alt={item.name} className="w-full h-48 object-cover rounded-lg" />
      <h3 className="text-xl font-bold mt-4">{item.name}</h3>
      <p className="text-gray-600 mt-2">{item.description}</p>
      <div className="flex justify-between items-center mt-4">
        <span className="text-2xl font-bold text-orange-600">${item.price}</span>
        <button
          onClick={handleBookNow}
          disabled={!item.is_available || loading}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Loading...' : item.is_available ? 'Book Now' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
};

export default FoodMenuItemCard;
```

### Example: Food Package Card

```jsx
const FoodPackageCard = ({ packageData, providerId }) => {
  const navigate = useNavigate();

  const handleBookPackage = () => {
    navigate('/book-food-package', {
      state: {
        package: packageData,
        providerId: providerId
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <img src={packageData.image_url} alt={packageData.name} className="w-full h-48 object-cover rounded-lg" />
      <h3 className="text-xl font-bold mt-4">{packageData.name}</h3>
      <p className="text-gray-600 mt-2">{packageData.description}</p>
      <div className="mt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span>Serves:</span>
          <span className="font-medium">{packageData.serves} people</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Category:</span>
          <span className="font-medium">{packageData.category}</span>
        </div>
      </div>
      <div className="flex justify-between items-center mt-4">
        <span className="text-2xl font-bold text-orange-600">${packageData.price}</span>
        <button
          onClick={handleBookPackage}
          disabled={!packageData.is_available}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-400"
        >
          {packageData.is_available ? 'Book Package' : 'Unavailable'}
        </button>
      </div>
    </div>
  );
};
```

### Example: Event Card

```jsx
const EventCard = ({ event }) => {
  const navigate = useNavigate();

  const handleBookTickets = () => {
    navigate('/book-event-tickets', {
      state: {
        event: event
      }
    });
  };

  const availableSpots = event.capacity - event.registered_count;
  const isSoldOut = availableSpots <= 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <img src={event.image_url} alt={event.title} className="w-full h-48 object-cover rounded-lg" />
      <h3 className="text-xl font-bold mt-4">{event.title}</h3>
      <p className="text-gray-600 mt-2">{event.description}</p>
      <div className="mt-4 space-y-2">
        <div className="flex items-center text-sm">
          <span className="text-gray-500">📅</span>
          <span className="ml-2">{new Date(event.event_date).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center text-sm">
          <span className="text-gray-500">📍</span>
          <span className="ml-2">{event.location}</span>
        </div>
        <div className="flex items-center text-sm">
          <span className="text-gray-500">🎟️</span>
          <span className="ml-2">{availableSpots} tickets available</span>
        </div>
      </div>
      <div className="flex justify-between items-center mt-4">
        <span className="text-2xl font-bold text-orange-600">${event.price}</span>
        <button
          onClick={handleBookTickets}
          disabled={isSoldOut}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isSoldOut ? 'Sold Out' : 'Book Tickets'}
        </button>
      </div>
    </div>
  );
};
```

## 📊 Updating Tourist Dashboard

The Tourist Dashboard should use the **unified booking API** to show all bookings:

```jsx
// In TouristDashboard.jsx
import { unifiedBookingAPI } from '../../services/api';

const TouristDashboard = () => {
  const [allBookings, setAllBookings] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      
      // Fetch ALL bookings across all types (automatically filtered by tourist_id)
      const response = await unifiedBookingAPI.getAllTouristBookings({
        status: 'all',
        page: 1,
        limit: 50
      });

      if (response.success) {
        setAllBookings(response.data.bookings);
        setStatistics(response.data.statistics);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>My Bookings</h1>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stats-card">
          <h3>Total Bookings</h3>
          <p className="text-4xl font-bold">{statistics?.total || 0}</p>
        </div>
        <div className="stats-card">
          <h3>Pending</h3>
          <p className="text-4xl font-bold">{statistics?.by_status.pending || 0}</p>
        </div>
        <div className="stats-card">
          <h3>Confirmed</h3>
          <p className="text-4xl font-bold">{statistics?.by_status.confirmed || 0}</p>
        </div>
        <div className="stats-card">
          <h3>Completed</h3>
          <p className="text-4xl font-bold">{statistics?.by_status.completed || 0}</p>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {allBookings.map(booking => (
          <BookingCard key={booking._id} booking={booking} />
        ))}
      </div>
    </div>
  );
};
```

## 📊 Updating Provider Dashboard

Food Provider Dashboard should show ONLY their orders:

```jsx
// In FoodProviderDashboard.jsx
import { foodMenuBookingAPI, foodPackageBookingAPI, unifiedBookingAPI } from '../../services/api';

const FoodProviderDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'menu', 'package'

  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'all') {
        // Get ALL provider bookings (automatically filtered by provider_id)
        const response = await unifiedBookingAPI.getAllProviderBookings({
          status: selectedStatus
        });
        if (response.success) {
          setOrders(response.data.bookings);
        }
      } else if (activeTab === 'menu') {
        // Get only food menu bookings (automatically filtered by provider_id)
        const response = await foodMenuBookingAPI.getProviderBookings({
          status: selectedStatus
        });
        if (response.success) {
          setOrders(response.data.bookings);
        }
      } else if (activeTab === 'package') {
        // Get only food package bookings (automatically filtered by provider_id)
        const response = await foodPackageBookingAPI.getProviderBookings({
          status: selectedStatus
        });
        if (response.success) {
          setOrders(response.data.bookings);
        }
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      // Determine booking type from order data
      if (order.booking_type === 'food_menu') {
        await foodMenuBookingAPI.acceptBooking(orderId, {
          provider_response: 'Order accepted!',
          estimated_preparation_time: '30 minutes'
        });
      } else if (order.booking_type === 'food_package') {
        await foodPackageBookingAPI.acceptBooking(orderId, {
          provider_response: 'Package order accepted!',
          estimated_preparation_time: '2 hours'
        });
      }
      
      toast.success('Order accepted successfully!');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to accept order');
    }
  };

  return (
    <div>
      <h1>Food Provider Dashboard</h1>
      
      {/* Tabs */}
      <div className="tabs">
        <button onClick={() => setActiveTab('all')}>All Orders</button>
        <button onClick={() => setActiveTab('menu')}>Menu Orders</button>
        <button onClick={() => setActiveTab('package')}>Package Orders</button>
      </div>

      {/* Orders Table */}
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Type</th>
            <th>Status</th>
            <th>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order._id}>
              <td>{order.booking_number}</td>
              <td>{order.tourist_id?.name || order.contact_name}</td>
              <td>{order.booking_type}</td>
              <td><Badge status={order.status} /></td>
              <td>${order.total_amount.toFixed(2)}</td>
              <td>
                {order.status === 'pending' && (
                  <>
                    <button onClick={() => handleAcceptOrder(order._id)}>
                      Accept
                    </button>
                    <button onClick={() => handleRejectOrder(order._id)}>
                      Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

## 🔒 Security & Filtering

### How It Works Automatically:

1. **Authentication Token**: When a user logs in, they receive a JWT token containing their user ID and role
2. **Automatic Extraction**: All API requests include the token in the `Authorization` header
3. **Backend Filtering**: The backend middleware extracts the user ID from the token and automatically filters:
   - Tourist endpoints: `{ tourist_id: req.user.userId }`
   - Provider endpoints: `{ provider_id: req.user.userId }` or `{ event_manager_id: req.user.userId }`, etc.

### You Don't Need To:
- ❌ Pass `tourist_id` manually in requests
- ❌ Pass `provider_id` manually in requests
- ❌ Filter on the frontend
- ❌ Worry about users seeing other people's bookings

### The Backend Handles:
- ✅ Automatic user ID extraction from JWT
- ✅ Query filtering by user ID
- ✅ Authorization checks
- ✅ Preventing unauthorized access

## 📝 Status Flow

```
Tourist Creates Booking → pending
Provider Reviews → accepts/rejects
If accepted → accepted
Provider Confirms → confirmed
Provider Prepares → preparing
Provider Marks Ready → ready
Delivered → delivered
Completed → completed
```

Or:
```
pending → rejected
pending/accepted/confirmed → cancelled
```

## 🎯 Key Takeaways

1. **All endpoints are automatically filtered** - You don't pass user IDs
2. **Use the unified API** for showing all booking types to tourists
3. **Add booking buttons** to service cards using the examples above
4. **Provider dashboards** automatically show only their bookings
5. **Tourist dashboards** automatically show only their bookings
6. **Status management** is handled through dedicated endpoints

## 📞 Need Help?

- Check `backend/NEW_BOOKING_APIS.md` for detailed API documentation
- Check `backend/IMPLEMENTATION_SUMMARY.md` for backend implementation details
- Check `backend/QUICK_REFERENCE.md` for quick API reference
