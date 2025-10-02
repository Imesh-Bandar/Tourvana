# Dashboard Testing Guide

## Quick Reference for Testing All Provider Dashboards

---

## 🎯 Event Manager Dashboard

**URL:** `/event-manager-dashboard`

### Test Scenarios:

#### 1. Events Management
- [ ] Click "Create Event" button
- [ ] Fill in all required fields in the event form
- [ ] Submit and verify event appears in the grid
- [ ] Click "Edit" button on an event
- [ ] Modify event details and save
- [ ] Click "Delete" button and confirm deletion
- [ ] Search for events by name
- [ ] Verify event status (Active/Inactive) displays correctly

#### 2. Bookings Management
- [ ] View all bookings in the table
- [ ] Filter by status (All, Pending, Confirmed, etc.)
- [ ] Search by customer name or booking number
- [ ] Click "View Details" on a booking
- [ ] Accept a pending booking
- [ ] Reject a pending booking (provide reason)
- [ ] Check-in a confirmed booking
- [ ] Download booking report
- [ ] Download income report
- [ ] Download ticket list for an event

#### 3. Verify Statistics
- [ ] Check Total Bookings count
- [ ] Check Pending Bookings count
- [ ] Check Confirmed Bookings count
- [ ] Check Total Revenue amount

---

## 🍽️ Food Provider Dashboard

**URL:** `/food-provider-dashboard`

### Test Scenarios:

#### 1. Menu Management
- [ ] Click "Add Menu Item" button
- [ ] Fill in menu item details (name, price, category, etc.)
- [ ] Add ingredients (comma-separated)
- [ ] Add dietary information (comma-separated)
- [ ] Upload image (URL or file)
- [ ] Toggle availability
- [ ] Submit and verify item appears in table
- [ ] Edit an existing menu item
- [ ] Delete a menu item
- [ ] Search menu items by name or category
- [ ] Verify summary stats (Total, Available, Unavailable, Categories)

#### 2. Packages Management
- [ ] Click "Add Package" button
- [ ] Fill in package details
- [ ] Add package items (comma-separated)
- [ ] Set serves count and preparation time
- [ ] Submit and verify package appears
- [ ] Edit a package (verify `startEditPackage` works)
- [ ] Delete a package
- [ ] Search packages

#### 3. Orders Management
- [ ] View all orders in table
- [ ] Filter by status (Pending, Confirmed, Preparing, etc.)
- [ ] Search by customer name or order number
- [ ] View order details
- [ ] Accept a pending order
- [ ] Reject a pending order (with reason)
- [ ] Update order status (Confirmed → Preparing → Ready → Delivered)
- [ ] Verify different status workflow buttons appear correctly

#### 4. Verify Statistics
- [ ] Check Total Orders
- [ ] Check Pending Orders
- [ ] Check Confirmed Orders
- [ ] Check Completed Orders
- [ ] Check Total Revenue

---

## 🏨 Hotel Manager Dashboard

**URL:** `/hotel-manager-dashboard`

### Test Scenarios:

#### 1. Rooms Management (NEW)
- [ ] Click "Add Room" button
- [ ] Fill in room details:
  - Room number and type
  - Description
  - Price per night
  - Capacity
  - Floor
  - View type, Bed type, Size
  - Amenities (comma-separated)
  - Images (comma-separated URLs)
  - Availability toggle
- [ ] Submit and verify room appears in table
- [ ] Edit a room
- [ ] Delete a room
- [ ] Search rooms by number or type
- [ ] Verify all columns display correctly

#### 2. Packages Management (NEW)
- [ ] Click "Add Package" button
- [ ] Fill in package details:
  - Package name and description
  - Price
  - Duration (nights)
  - Room type
  - Max guests
  - Meal plan
  - Included services (comma-separated)
  - Special amenities (comma-separated)
  - Availability toggle
- [ ] Submit and verify package appears
- [ ] Edit a package
- [ ] Delete a package
- [ ] Search packages

#### 3. Bookings Management
- [ ] View all hotel bookings
- [ ] Filter by status (Pending, Confirmed, Checked In, Checked Out)
- [ ] Search bookings
- [ ] View booking details
- [ ] Accept a pending booking
- [ ] Reject a pending booking
- [ ] Check-in a confirmed booking
- [ ] Check-out a checked-in booking (with extra charges)

#### 4. Verify Statistics
- [ ] Check Total Bookings
- [ ] Check Pending Bookings
- [ ] Check Confirmed Bookings
- [ ] Check Checked In Guests
- [ ] Check Total Revenue

---

## 🗺️ Tour Guide Dashboard

**URL:** `/tour-guide-dashboard`

### Test Scenarios:

#### 1. Trip Packages Management
- [ ] Click "Add Package" button
- [ ] Fill in package details in modal
- [ ] Submit and verify package appears
- [ ] Edit a package
- [ ] Delete a package
- [ ] Search packages by name, destination, or type
- [ ] Download package report

#### 2. Bookings Management
- [ ] View all tour bookings
- [ ] Filter by status (Pending, Confirmed, In Progress, Completed)
- [ ] Search bookings
- [ ] View booking details
- [ ] Accept a standard booking
- [ ] Provide custom quote for custom booking
- [ ] Reject a booking (with reason)
- [ ] Start a confirmed trip
- [ ] Complete an in-progress trip
- [ ] Download booking report
- [ ] Download income report

#### 3. Gallery Management
- [ ] Navigate to Gallery tab
- [ ] Test GalleryManager component
- [ ] Upload photos
- [ ] View gallery images

#### 4. Verify Statistics
- [ ] Check Total Bookings
- [ ] Check Pending Bookings
- [ ] Check Active Trips
- [ ] Check Completed Trips
- [ ] Check Total Revenue

---

## 🔍 Common Test Cases (All Dashboards)

### Search Functionality
- [ ] Test real-time search
- [ ] Test search with no results
- [ ] Test search with partial matches
- [ ] Clear search and verify all items return

### Filter Functionality
- [ ] Test each status filter
- [ ] Verify "All" shows everything
- [ ] Test filter with empty results
- [ ] Combine search and filter

### Table/Grid Views
- [ ] Verify responsive design (mobile, tablet, desktop)
- [ ] Check column alignment
- [ ] Verify action buttons work
- [ ] Test empty states
- [ ] Verify loading states

### Modals
- [ ] Open and close modals
- [ ] Click outside to close
- [ ] Press Escape to close
- [ ] Test form validation (required fields)
- [ ] Test cancel button
- [ ] Verify modal scrolling for long content

### Status Management
- [ ] Verify status badges display correctly
- [ ] Test status transitions (workflow)
- [ ] Verify buttons appear/disappear based on status
- [ ] Test status change confirmations

### Error Handling
- [ ] Test with network error
- [ ] Test with invalid data
- [ ] Test with missing required fields
- [ ] Verify error messages display

---

## 📱 Responsive Design Testing

Test each dashboard on:
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

Verify:
- [ ] Tables scroll horizontally on mobile
- [ ] Cards stack properly
- [ ] Buttons are accessible
- [ ] Modals fit screen
- [ ] Stats cards responsive

---

## 🎨 UI/UX Checklist

For each dashboard:
- [ ] Consistent color scheme
- [ ] Icons display correctly
- [ ] Hover effects work
- [ ] Loading indicators appear
- [ ] Success/error alerts show
- [ ] Empty states are helpful
- [ ] Buttons have proper states (disabled, loading)

---

## 🐛 Known Issues to Test

1. **Image Upload:**
   - Currently uses URLs only
   - File upload needs backend endpoint

2. **API Integration:**
   - Verify all endpoints exist
   - Check data structure matches
   - Test error responses

3. **Comma-Separated Fields:**
   - Test with/without spaces
   - Test empty values
   - Test single vs multiple values

---

## ✅ Acceptance Criteria

Dashboard is complete when:
- [ ] All CRUD operations work
- [ ] Search and filter function correctly
- [ ] Booking accept/reject works
- [ ] Status transitions work
- [ ] Statistics calculate correctly
- [ ] Modals open/close properly
- [ ] Forms validate correctly
- [ ] No console errors
- [ ] Responsive on all devices
- [ ] Accessible (keyboard navigation)

---

## 🚀 Testing Priority

### Priority 1 (Critical)
1. Booking accept/reject functionality
2. CRUD operations (Create, Read, Update, Delete)
3. Status management workflow

### Priority 2 (High)
1. Search functionality
2. Filter by status
3. View details modals
4. Form validation

### Priority 3 (Medium)
1. Statistics accuracy
2. Responsive design
3. Loading states
4. Error handling

### Priority 4 (Low)
1. Report downloads
2. Advanced filters
3. UI animations
4. Tooltips

---

## 📝 Test Report Template

For each test session, document:

```
Date: __________
Tester: __________
Dashboard: __________
Browser: __________
Device: __________

Test Results:
✅ Passed Tests: ____
❌ Failed Tests: ____
⚠️ Warnings: ____

Issues Found:
1. [Description]
   - Severity: Critical/High/Medium/Low
   - Steps to reproduce:
   - Expected result:
   - Actual result:
   - Screenshot: [link]

2. ...

Notes:
[Any additional observations]
```

---

## 🎉 Testing Complete!

Once all tests pass, the dashboard is ready for production deployment!
