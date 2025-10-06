# Food Provider API Integration

This document explains how the frontend integrates with your existing food provider APIs.

## 🔌 API Endpoints Used

### Food Providers
- `GET /api/v1/public/food/providers` - Get all food providers
- `GET /api/v1/public/food/providers/:id` - Get specific food provider details

### Food Packages
- `GET /api/v1/public/food/packages` - Get all food packages
- `GET /api/v1/public/food/providers/:id/packages` - Get packages for specific provider

### Food Menu Items
- `GET /api/v1/food-provider/menu/all?is_available=true&provider_id=:id` - Get menu items for provider

## 🏗️ Frontend Integration

### API Service (`/frontend/src/services/api.js`)
```javascript
// Centralized API service for all food provider endpoints
const API_BASE_URL = 'http://localhost:8085/api/v1';

// Food Provider APIs
async getFoodProviders() {
  return this.request('/public/food/providers');
}

async getFoodProviderDetails(providerId) {
  return this.request(`/public/food/providers/${providerId}`);
}

async getFoodPackages() {
  return this.request('/public/food/packages');
}

async getFoodProviderPackages(providerId) {
  return this.request(`/public/food/providers/${providerId}/packages`);
}

async getFoodProviderMenu(providerId) {
  return this.request(`/food-provider/menu/all?is_available=true&provider_id=${providerId}`);
}
```

### Homepage Integration (`/frontend/src/components/pages/Home/HomePage.jsx`)
- Fetches food providers and packages on page load
- Displays providers in card format with images and ratings
- Shows available packages for each provider
- Includes search and filter functionality

### Provider Detail Page (`/frontend/src/components/pages/Provider/ProviderDetailPage.jsx`)
- Shows detailed provider information
- Tabbed interface for Packages and Menu Items
- Package cards with pricing and features
- Menu item cards with add to cart functionality
- Booking modal for packages and menu items

## 🎨 UI Components

### Provider Cards
- Display provider name, description, location, and rating
- Show available packages preview
- "View Details" and "Book Now" buttons
- Responsive design with hover effects

### Package Cards
- Package name, description, and pricing
- Features and inclusions
- Expandable details
- Book package button

### Menu Item Cards
- Item name, description, and pricing
- Preparation time and category
- Vegetarian indicator
- Add to cart button

## 🧪 Testing

### Test API Component (`/frontend/src/components/TestAPI.jsx`)
- Accessible at `/test-api` route
- Tests all API endpoints
- Displays raw data for debugging
- Shows error messages if APIs fail

### How to Test
1. Start your backend server on port 8085
2. Start the frontend: `cd frontend && npm run dev`
3. Visit `http://localhost:5173/test-api`
4. Check console logs for API responses

## 📊 Data Structure Expected

### Food Provider Object
```javascript
{
  _id: "provider_id",
  name: "Restaurant Name",
  restaurant_name: "Restaurant Name", // Alternative field
  description: "Restaurant description",
  about: "About text", // Alternative field
  city: "City Name",
  location: "Location", // Alternative field
  rating: 4.5,
  review_count: 100,
  image_url: "https://example.com/image.jpg",
  cover_image: "https://example.com/cover.jpg", // Alternative field
  phone: "+1234567890",
  contact_number: "+1234567890", // Alternative field
  email: "contact@restaurant.com",
  contact_email: "contact@restaurant.com", // Alternative field
  website: "https://restaurant.com",
  is_verified: true
}
```

### Food Package Object
```javascript
{
  _id: "package_id",
  package_name: "Package Name",
  name: "Package Name", // Alternative field
  description: "Package description",
  price: 50.00,
  total_price: 50.00, // Alternative field
  image_url: "https://example.com/package.jpg",
  cover_image: "https://example.com/cover.jpg", // Alternative field
  max_people: 4,
  capacity: 4, // Alternative field
  duration: "2 hours",
  features: ["Feature 1", "Feature 2"],
  inclusions: ["Item 1", "Item 2"],
  provider_id: "provider_id",
  food_provider_id: "provider_id", // Alternative field
  provider_name: "Provider Name",
  food_provider_name: "Provider Name" // Alternative field
}
```

### Menu Item Object
```javascript
{
  _id: "item_id",
  name: "Item Name",
  item_name: "Item Name", // Alternative field
  description: "Item description",
  price: 15.00,
  price_per_person: 15.00, // Alternative field
  image_url: "https://example.com/item.jpg",
  cover_image: "https://example.com/cover.jpg", // Alternative field
  preparation_time: "15-20 mins",
  category: "Main Course",
  is_vegetarian: true,
  provider_id: "provider_id",
  food_provider_id: "provider_id" // Alternative field
}
```

## 🔧 Configuration

### API Base URL
Update the API base URL in `/frontend/src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8085/api/v1';
```

### CORS Configuration
Ensure your backend allows CORS requests from the frontend:
```javascript
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

## 🚀 Getting Started

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend Server**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test API Integration**
   - Visit `http://localhost:5173/test-api`
   - Check if data loads correctly
   - View console for any errors

4. **Browse Food Providers**
   - Visit `http://localhost:5173`
   - See food providers on homepage
   - Click "View Details" to see packages and menu

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend has CORS enabled
   - Check if frontend URL is allowed

2. **API Not Found (404)**
   - Verify API endpoints are correct
   - Check if backend server is running
   - Ensure API routes are properly defined

3. **Data Not Loading**
   - Check browser console for errors
   - Verify API responses in Network tab
   - Test API endpoints directly with Postman/curl

4. **Images Not Showing**
   - Check if image URLs are valid
   - Ensure images are accessible
   - Fallback to Unsplash images if needed

### Debug Steps

1. Open browser Developer Tools
2. Go to Network tab
3. Refresh the page
4. Check API requests and responses
5. Look for any error status codes
6. Check console for JavaScript errors

## 📝 Notes

- The frontend handles both `_id` and `id` fields for compatibility
- Alternative field names are supported (e.g., `name` and `restaurant_name`)
- Images fallback to Unsplash if not provided
- All prices are formatted as currency
- Responsive design works on all screen sizes

## 🔄 Future Enhancements

- Add authentication for protected endpoints
- Implement real-time updates
- Add image upload functionality
- Include review and rating system
- Add advanced filtering options
- Implement cart functionality
- Add payment integration