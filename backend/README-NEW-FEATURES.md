# New Features Implementation

This document outlines the new features implemented for the Tourvana backend, including map integration, booking system, payment processing, and universal search functionality.

## 🚀 New Features Overview

### 1. Map Integration & Location-Based Search
- **Location data for all providers** (food providers, tour guides, event managers, hotel managers)
- **Geocoding service** for address-to-coordinates conversion
- **Distance-based search** with radius filtering
- **Location management** for providers

### 2. Food Booking System
- **Complete booking workflow** from creation to delivery
- **Real-time status updates** (pending, confirmed, preparing, ready, out_for_delivery, delivered)
- **Rating and review system**
- **Cancellation handling** with reason tracking

### 3. Stripe Payment Integration
- **Payment intent creation** for secure payments
- **Payment confirmation** and status tracking
- **Refund processing** with reason tracking
- **Payment history** for users

### 4. Universal Search
- **Cross-platform search** across all provider types
- **Location-aware search** with distance calculation
- **Search suggestions** for better UX
- **Category filtering** (food, events, hotels, tour guides)

## 📁 New File Structure

```
backend/src/
├── controller/
│   ├── Payment/
│   │   └── paymentController.js
│   ├── Booking/
│   │   └── foodBookingController.js
│   ├── Search/
│   │   ├── locationSearchController.js
│   │   └── universalSearchController.js
│   └── Provider/
│       └── locationController.js
├── models/
│   ├── Payment/
│   │   └── Payment.model.js
│   └── Booking/
│       └── FoodBooking.model.js
├── routes/
│   ├── Payment/
│   │   └── paymentRoutes.js
│   ├── Booking/
│   │   └── foodBookingRoutes.js
│   ├── Search/
│   │   └── searchRoutes.js
│   └── Provider/
│       └── locationRoutes.js
├── services/
│   └── mapService.js
└── docs/
    └── NewAPIEndpoints.md
```

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install stripe node-geocoder geolib
```

### 2. Environment Variables
Add these to your `.env` file:
```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Optional: For production geocoding
GEOCODING_PROVIDER=google
GEOCODING_API_KEY=your_geocoding_api_key
```

### 3. Database Migration
The User model has been updated with location data. Existing users will need to update their location information through the API.

## 🛠 API Endpoints

### Payment Endpoints
- `POST /api/v1/payments/create-intent` - Create payment intent
- `POST /api/v1/payments/confirm` - Confirm payment
- `POST /api/v1/payments/refund` - Process refund
- `GET /api/v1/payments/history` - Get payment history
- `GET /api/v1/payments/:payment_id` - Get payment details

### Food Booking Endpoints
- `POST /api/v1/food-bookings/create` - Create food booking
- `GET /api/v1/food-bookings/user` - Get user's bookings
- `GET /api/v1/food-bookings/provider` - Get provider's bookings
- `PUT /api/v1/food-bookings/:id/status` - Update booking status
- `PUT /api/v1/food-bookings/:id/cancel` - Cancel booking
- `POST /api/v1/food-bookings/:id/review` - Add rating/review
- `GET /api/v1/food-bookings/:id` - Get booking details

### Search Endpoints
- `GET /api/v1/search/food-providers/location` - Search food providers by location
- `GET /api/v1/search/food-items/location` - Search food items by location
- `GET /api/v1/search/nearby-providers` - Get nearby providers with menu
- `GET /api/v1/search/universal` - Universal search across all services
- `GET /api/v1/search/suggestions` - Get search suggestions

### Location Management Endpoints
- `PUT /api/v1/provider/location` - Update provider location
- `GET /api/v1/provider/location` - Get provider location
- `PUT /api/v1/provider/service-radius` - Update service radius

## 🔍 Key Features

### Location-Based Search
```javascript
// Search food providers within 10km radius
GET /api/v1/search/food-providers/location?latitude=40.7128&longitude=-74.0060&radius=10&cuisine_type=italian
```

### Food Booking Flow
```javascript
// 1. Create booking
POST /api/v1/food-bookings/create
{
  "provider_id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "food_items": [{"item_id": "64f1a2b3c4d5e6f7g8h9i0j3", "quantity": 2}],
  "delivery_address": {...},
  "preferred_delivery_time": "2024-01-15T18:00:00Z"
}

// 2. Create payment intent
POST /api/v1/payments/create-intent
{
  "booking_id": "booking_id_from_step_1",
  "amount": 25.99
}

// 3. Confirm payment (after Stripe payment)
POST /api/v1/payments/confirm
{
  "payment_intent_id": "pi_1234567890"
}
```

### Universal Search
```javascript
// Search across all services
GET /api/v1/search/universal?query=pizza&latitude=40.7128&longitude=-74.0060&category=all
```

## 🧪 Testing

Run the test script to verify all new features:
```bash
node test-new-features.js
```

**Note:** Update the test script with valid JWT tokens and provider IDs before running.

## 📊 Database Schema Updates

### User Model Updates
All provider roles now include:
- `location` object with address and coordinates
- `service_radius` for delivery/service area
- `operating_hours` (for food providers)

### New Models
- **Payment**: Tracks Stripe payment intents and refunds
- **FoodBooking**: Manages food orders and delivery

## 🔒 Security Features

- **JWT authentication** required for all endpoints
- **Role-based access control** for provider-specific operations
- **Input validation** for coordinates and addresses
- **Rate limiting** on payment endpoints
- **Secure payment processing** via Stripe

## 🚀 Performance Optimizations

- **Indexed location fields** for faster geospatial queries
- **Pagination** on all list endpoints
- **Distance-based sorting** for location searches
- **Efficient geospatial calculations** using geolib

## 🔄 Integration Points

### Frontend Integration
The new APIs are designed to work seamlessly with:
- **Map components** (Google Maps, Mapbox, etc.)
- **Payment forms** (Stripe Elements)
- **Search interfaces** with autocomplete
- **Booking management** dashboards

### Third-Party Services
- **Stripe** for payment processing
- **OpenStreetMap/Google** for geocoding
- **Geolib** for distance calculations

## 📈 Monitoring & Analytics

Consider implementing:
- **Payment success/failure tracking**
- **Search query analytics**
- **Location-based usage patterns**
- **Booking conversion rates**

## 🐛 Troubleshooting

### Common Issues
1. **Geocoding failures**: Check API key and address format
2. **Payment errors**: Verify Stripe keys and webhook configuration
3. **Location search not working**: Ensure coordinates are properly formatted
4. **Distance calculations**: Verify latitude/longitude are in decimal degrees

### Debug Mode
Enable detailed logging by setting:
```env
DEBUG=location,payment,booking
```

## 📝 Next Steps

1. **Configure Stripe** with your account details
2. **Set up geocoding** service (optional, defaults to OpenStreetMap)
3. **Test all endpoints** with the provided test script
4. **Update frontend** to integrate with new APIs
5. **Monitor performance** and optimize as needed

## 🤝 Support

For issues or questions:
1. Check the API documentation in `/src/docs/NewAPIEndpoints.md`
2. Review the test script for usage examples
3. Check server logs for detailed error messages
4. Verify environment variables are properly set

---

**Happy coding! 🎉**