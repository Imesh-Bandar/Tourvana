# Setup Instructions for New Provider Features

## 🚀 Quick Start

### 1. Install New Dependencies

The new report generation features require the `pdfkit` package. Install it by running:

```bash
# From the root directory
npm install
```

This will install `pdfkit@^0.15.0` which has already been added to package.json.

### 2. Restart the Backend Server

After installing dependencies, restart your backend server:

```bash
npm run dev
# or
npm start
```

### 3. Verify the Installation

Check that the server starts without errors and you should see:
```
Tourvana backend server is running at http://localhost:8085
```

---

## 📝 New API Endpoints Available

### Report Endpoints

All report endpoints support both JSON and PDF formats via the `?format=pdf` query parameter.

#### Tour Guide Reports
```
GET /api/v1/reports/tour-guide/bookings
Query params: start_date, end_date, format (json|pdf)
Auth: Required (Tour Guide role)
```

#### Event Manager Reports
```
GET /api/v1/reports/event-manager/bookings
Query params: start_date, end_date, event_id, format (json|pdf)
Auth: Required (Event Manager role)

GET /api/v1/reports/event-manager/event/:eventId/tickets
Query params: format (json|pdf|csv)
Auth: Required (Event Manager role)
```

#### Food Provider Reports
```
GET /api/v1/reports/food-provider/income
Query params: start_date, end_date, format (json|pdf)
Auth: Required (Food Provider role)
```

#### Hotel Manager Reports
```
GET /api/v1/reports/hotel-manager/income
Query params: start_date, end_date, format (json|pdf)
Auth: Required (Hotel Manager role)
```

### Event Management Endpoints

```
GET    /api/v1/Event-Manager/my/events        # Get manager's events
POST   /api/v1/Event-Manager/                 # Create event
GET    /api/v1/Event-Manager/:id              # Get event by ID
PUT    /api/v1/Event-Manager/:id              # Update event
DELETE /api/v1/Event-Manager/:id              # Delete event
GET    /api/v1/Event-Manager/:eventId/statistics  # Get event stats
```

### Trip Package Endpoints (Already Existing)

```
GET    /api/v1/trip-packages/guide/my-packages  # Get guide's packages
POST   /api/v1/trip-packages/                   # Create package
PUT    /api/v1/trip-packages/:id                # Update package
DELETE /api/v1/trip-packages/:id                # Delete package
```

---

## 🧪 Testing the New Features

### 1. Test Report Generation (via Postman/Thunder Client)

**Get Tour Guide Report (JSON)**
```
GET http://localhost:8085/api/v1/reports/tour-guide/bookings?start_date=2024-01-01&end_date=2024-12-31
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
```

**Download Tour Guide Report (PDF)**
```
GET http://localhost:8085/api/v1/reports/tour-guide/bookings?format=pdf&start_date=2024-01-01&end_date=2024-12-31
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
```

### 2. Test Event Management

**Get My Events**
```
GET http://localhost:8085/api/v1/Event-Manager/my/events
Headers:
  Authorization: Bearer EVENT_MANAGER_TOKEN
```

**Create Event**
```
POST http://localhost:8085/api/v1/Event-Manager/
Headers:
  Authorization: Bearer EVENT_MANAGER_TOKEN
  Content-Type: application/json
Body:
{
  "title": "Beach Party",
  "description": "Annual beach party event",
  "event_date": "2024-12-31T18:00:00Z",
  "location": "Colombo Beach",
  "category": "party",
  "ticket_price": 50,
  "max_attendees": 200,
  "status": "active"
}
```

### 3. Test Food Provider Income Report

```
GET http://localhost:8085/api/v1/reports/food-provider/income?format=pdf&start_date=2024-01-01&end_date=2024-12-31
Headers:
  Authorization: Bearer FOOD_PROVIDER_TOKEN
```

---

## 🔧 Frontend Integration

### Using the New API Functions

The frontend `api.js` service has been updated with all new endpoints. Here's how to use them:

#### Example 1: Download Tour Guide Report as PDF

```javascript
import api from '../services/api';

const handleDownloadReport = () => {
  api.reports.downloadTourGuideReportPDF({
    start_date: '2024-01-01',
    end_date: '2024-12-31'
  });
};
```

#### Example 2: Create New Event

```javascript
const handleCreateEvent = async (eventData) => {
  try {
    const response = await api.eventManagement.createEvent(eventData);
    if (response.success) {
      alert('Event created successfully!');
      // Refresh event list
      fetchEvents();
    }
  } catch (error) {
    alert('Failed to create event: ' + error.message);
  }
};
```

#### Example 3: Export Event Tickets

```javascript
const handleExportTickets = (eventId) => {
  // This will open PDF in a new tab
  api.reports.exportEventTicketOrders(eventId, 'pdf');
};
```

#### Example 4: Get Income Report Data

```javascript
const handleGetIncomeReport = async () => {
  try {
    const response = await api.reports.getFoodProviderReport({
      start_date: startDate,
      end_date: endDate
    });
    setReportData(response.data);
  } catch (error) {
    console.error('Failed to fetch report:', error);
  }
};
```

---

## 📊 Database Models Used

The new features work with existing models:

- **TourBooking** - Tour guide bookings
- **EventBooking** - Event bookings
- **FoodBooking** - Food orders
- **RoomBooking** - Hotel bookings
- **Event** - Event details
- **TripPackage** - Tour packages
- **Room** - Hotel rooms

No new database migrations are required!

---

## 🐛 Troubleshooting

### Issue: "Module not found: pdfkit"

**Solution:**
```bash
npm install
# or specifically
npm install pdfkit@^0.15.0
```

### Issue: "Cannot read property 'id' of undefined"

**Solution:** Make sure you're sending the auth token in the request headers:
```javascript
headers: {
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}
```

### Issue: PDF not generating/downloading

**Solution:** 
1. Check that pdfkit is installed
2. Verify the route is correctly registered in server.js
3. Check browser console for errors
4. Ensure popup blocker isn't blocking the download

### Issue: "Unauthorized" error

**Solution:**
1. Make sure you're logged in with the correct role
2. Verify the token is valid
3. Check that the authorization middleware is working

### Issue: Route not found (404)

**Solution:**
1. Verify server.js includes: `app.use('/api/v1/reports', reportRoutes);`
2. Restart the server after adding new routes
3. Check the URL path is correct

---

## 📱 Frontend Dashboard Integration

### Tour Guide Dashboard
- Already has booking management ✅
- Already has gallery management ✅
- **TO DO**: Add trip packages CRUD interface
- **TO DO**: Add report download button

### Event Manager Dashboard
- Already has booking management ✅
- **TO DO**: Add event CRUD interface
- **TO DO**: Add ticket export functionality
- **TO DO**: Add event statistics display

### Food Provider Dashboard
- Already has order management ✅
- Already has menu management ✅
- Already has package management ✅
- **TO DO**: Add income report download button

### Hotel Manager Dashboard
- Already has booking management ✅
- **TO DO**: Add room CRUD interface
- **TO DO**: Add room availability calendar
- **TO DO**: Add income report download button

---

## 🎨 UI Components Needed

### Report Button Component Example

```javascript
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';

const ReportDownloadButton = ({ onDownload, loading }) => {
  return (
    <button
      onClick={onDownload}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
    >
      <DocumentArrowDownIcon className="w-5 h-5" />
      {loading ? 'Generating...' : 'Download Report'}
    </button>
  );
};
```

### Date Range Picker for Reports

```javascript
const [dateRange, setDateRange] = useState({
  start_date: '',
  end_date: ''
});

<div className="flex gap-4">
  <input
    type="date"
    value={dateRange.start_date}
    onChange={(e) => setDateRange({...dateRange, start_date: e.target.value})}
    className="px-4 py-2 border rounded-lg"
  />
  <input
    type="date"
    value={dateRange.end_date}
    onChange={(e) => setDateRange({...dateRange, end_date: e.target.value})}
    className="px-4 py-2 border rounded-lg"
  />
</div>
```

---

## 📚 Additional Resources

- **Backend Controllers**: `/workspace/backend/src/controller/reports/`
- **Frontend API Service**: `/workspace/frontend/src/services/api.js`
- **Feature Summary**: `/workspace/PROVIDER_FEATURES_SUMMARY.md`
- **Event Controller**: `/workspace/backend/src/controller/EventManager/Events/Event.Controller.js`
- **Trip Package Controller**: `/workspace/backend/src/controller/TourGuide/TripPackageController.js`

---

## ✅ Verification Checklist

After setup, verify these work:

- [ ] Backend server starts without errors
- [ ] Can access `/api/v1/reports/tour-guide/bookings` with auth
- [ ] Can access `/api/v1/Event-Manager/my/events` with auth
- [ ] PDF downloads work in browser
- [ ] JSON responses have correct structure
- [ ] Auth middleware blocks unauthorized access
- [ ] Role-based access control works (correct roles only)

---

## 🎯 Next Steps

1. Install dependencies: `npm install`
2. Restart server: `npm run dev`
3. Test API endpoints with Postman
4. Integrate frontend dashboard components
5. Add report download buttons to dashboards
6. Test with real user accounts
7. Deploy to production

---

## 💡 Tips

- Use browser DevTools Network tab to debug API calls
- Check server console for error messages
- Use `console.log()` liberally during development
- Test with different date ranges for reports
- Verify role-based access with different user types
- Keep tokens fresh (check expiration)

For questions or issues, refer to the PROVIDER_FEATURES_SUMMARY.md document.
