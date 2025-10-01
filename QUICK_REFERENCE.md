# 🚀 Quick Reference - Provider Features

## 📦 Installation (One-Time Setup)

```bash
# Install new dependencies (pdfkit)
npm install

# Restart backend server
npm run dev
```

---

## 🎯 Quick API Reference

### Tour Guide APIs

```javascript
// Get my trip packages
const packages = await api.tripPackages.getMyPackages();

// Create trip package
await api.tripPackages.createPackage(packageData);

// Update trip package
await api.tripPackages.updatePackage(packageId, packageData);

// Delete trip package
await api.tripPackages.deletePackage(packageId);

// Download booking report as PDF
api.reports.downloadTourGuideReportPDF({ start_date: '2024-01-01', end_date: '2024-12-31' });
```

### Event Manager APIs

```javascript
// Get my events
const events = await api.eventManagement.getMyEvents();

// Create event
await api.eventManagement.createEvent(eventData);

// Update event
await api.eventManagement.updateEvent(eventId, eventData);

// Delete event
await api.eventManagement.deleteEvent(eventId);

// Get event statistics
await api.eventManagement.getEventStatistics(eventId);

// Download booking report as PDF
api.reports.downloadEventManagerReportPDF({ start_date: '2024-01-01', end_date: '2024-12-31' });

// Export ticket orders as PDF
api.reports.exportEventTicketOrders(eventId, 'pdf');
```

### Food Provider APIs

```javascript
// Download income report as PDF
api.reports.downloadFoodProviderReportPDF({ start_date: '2024-01-01', end_date: '2024-12-31' });

// Get income report data (JSON)
const report = await api.reports.getFoodProviderReport({ start_date: '2024-01-01', end_date: '2024-12-31' });
```

### Hotel Manager APIs

```javascript
// Get my rooms
const rooms = await api.roomManagement.getMyRooms();

// Create room
await api.roomManagement.createRoom(roomData);

// Update room
await api.roomManagement.updateRoom(roomId, roomData);

// Delete room
await api.roomManagement.deleteRoom(roomId);

// Check room availability
await api.roomManagement.checkRoomAvailability(roomId, { check_in: '2024-12-01', check_out: '2024-12-05' });

// Download income report as PDF
api.reports.downloadHotelManagerReportPDF({ start_date: '2024-01-01', end_date: '2024-12-31' });
```

---

## 💻 Quick Frontend Integration

### Add Report Download Button

```javascript
import api from '../services/api';

// Tour Guide
<button onClick={() => api.reports.downloadTourGuideReportPDF({ start_date, end_date })}>
  Download Report
</button>

// Event Manager  
<button onClick={() => api.reports.downloadEventManagerReportPDF({ start_date, end_date })}>
  Download Report
</button>

// Food Provider
<button onClick={() => api.reports.downloadFoodProviderReportPDF({ start_date, end_date })}>
  Download Report
</button>

// Hotel Manager
<button onClick={() => api.reports.downloadHotelManagerReportPDF({ start_date, end_date })}>
  Download Report
</button>
```

### Create Event (Event Manager)

```javascript
const handleCreateEvent = async (eventData) => {
  try {
    const response = await api.eventManagement.createEvent({
      title: "My Event",
      description: "Event description",
      event_date: "2024-12-31",
      location: "Colombo",
      category: "party",
      ticket_price: 50,
      max_attendees: 200
    });
    
    if (response.success) {
      alert('Event created!');
      fetchEvents(); // Refresh list
    }
  } catch (error) {
    alert('Error: ' + error.message);
  }
};
```

### Export Event Tickets

```javascript
// Opens PDF in new tab
const handleExportTickets = (eventId) => {
  api.reports.exportEventTicketOrders(eventId, 'pdf');
};
```

---

## 🧪 Testing with Postman

### Tour Guide Report (PDF)
```
GET http://localhost:8085/api/v1/reports/tour-guide/bookings?format=pdf
Headers:
  Authorization: Bearer YOUR_TOUR_GUIDE_TOKEN
```

### Event Manager - Create Event
```
POST http://localhost:8085/api/v1/Event-Manager/
Headers:
  Authorization: Bearer YOUR_EVENT_MANAGER_TOKEN
  Content-Type: application/json
Body:
{
  "title": "Beach Party",
  "description": "Annual event",
  "event_date": "2024-12-31T18:00:00Z",
  "location": "Colombo Beach",
  "category": "party",
  "ticket_price": 50,
  "max_attendees": 200
}
```

### Event Manager - Export Tickets
```
GET http://localhost:8085/api/v1/reports/event-manager/event/EVENT_ID/tickets?format=pdf
Headers:
  Authorization: Bearer YOUR_EVENT_MANAGER_TOKEN
```

### Food Provider Report (PDF)
```
GET http://localhost:8085/api/v1/reports/food-provider/income?format=pdf
Headers:
  Authorization: Bearer YOUR_FOOD_PROVIDER_TOKEN
```

### Hotel Manager Report (PDF)
```
GET http://localhost:8085/api/v1/reports/hotel-manager/income?format=pdf
Headers:
  Authorization: Bearer YOUR_HOTEL_MANAGER_TOKEN
```

---

## 🔑 Key Endpoints Summary

| Role | Feature | Method | Endpoint |
|------|---------|--------|----------|
| Tour Guide | Trip Packages | GET | `/api/v1/trip-packages/guide/my-packages` |
| Tour Guide | Create Package | POST | `/api/v1/trip-packages/` |
| Tour Guide | Booking Report | GET | `/api/v1/reports/tour-guide/bookings` |
| Event Manager | My Events | GET | `/api/v1/Event-Manager/my/events` |
| Event Manager | Create Event | POST | `/api/v1/Event-Manager/` |
| Event Manager | Event Stats | GET | `/api/v1/Event-Manager/:id/statistics` |
| Event Manager | Export Tickets | GET | `/api/v1/reports/event-manager/event/:id/tickets` |
| Event Manager | Booking Report | GET | `/api/v1/reports/event-manager/bookings` |
| Food Provider | Income Report | GET | `/api/v1/reports/food-provider/income` |
| Hotel Manager | My Rooms | GET | `/api/v1/hotel-manager/rooms/my` |
| Hotel Manager | Create Room | POST | `/api/v1/hotel-manager/rooms` |
| Hotel Manager | Income Report | GET | `/api/v1/reports/hotel-manager/income` |

---

## 🐛 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| "Module not found: pdfkit" | Run `npm install` |
| "Unauthorized" | Add `Authorization: Bearer TOKEN` header |
| PDF not downloading | Check popup blocker, verify token |
| Route not found (404) | Restart server, verify route in server.js |
| CORS error | Server already configured for CORS |

---

## 📂 Important Files

| File | Purpose |
|------|---------|
| `/backend/src/controller/reports/reportGeneratorController.js` | Report generation logic |
| `/backend/src/routes/reports/reportRoutes.js` | Report routes |
| `/backend/src/controller/EventManager/Events/Event.Controller.js` | Event CRUD |
| `/frontend/src/services/api.js` | Frontend API service |
| `/package.json` | Dependencies (includes pdfkit) |

---

## ✅ Quick Checklist

### Backend Setup
- [ ] Run `npm install`
- [ ] Restart server with `npm run dev`
- [ ] Verify server starts without errors
- [ ] Test one report endpoint with Postman

### Frontend Integration
- [ ] Import api from '../services/api'
- [ ] Add report download buttons
- [ ] Test PDF generation
- [ ] Handle errors appropriately

---

## 🎯 Priority Integration Order

1. **Easy (5 mins)**: Add report download buttons to all dashboards
2. **Medium (2 hrs)**: Build event CRUD interface
3. **Medium (2 hrs)**: Build trip package CRUD interface  
4. **Medium (2 hrs)**: Build room CRUD interface
5. **Optional**: Add calendars, charts, analytics

---

## 💡 Pro Tips

- Use browser DevTools Network tab to debug API calls
- Check server console for detailed error messages
- Test with Postman before frontend integration
- Keep tokens fresh (check expiration)
- Use `console.log()` for debugging
- Verify user role matches endpoint requirements

---

## 📞 Need Help?

- **Full Documentation**: See `PROVIDER_FEATURES_SUMMARY.md`
- **Setup Guide**: See `SETUP_INSTRUCTIONS.md`
- **Implementation Status**: See `IMPLEMENTATION_COMPLETE.md`

---

**Remember**: Backend is 100% ready! Just connect the frontend UI to the existing APIs. 🚀
