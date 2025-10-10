# Tourvana Booking System - User Guide

## 📖 Table of Contents
1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [User Roles](#user-roles)
4. [Booking Flows](#booking-flows)
5. [Dashboard Guide](#dashboard-guide)
6. [FAQs](#faqs)

## 🌟 Introduction

Tourvana is a comprehensive booking platform that connects tourists with local service providers. Whether you're looking for food, accommodation, tours, or event services, Tourvana makes it easy to discover, book, and manage your experiences.

## 🚀 Getting Started

### For Tourists:

1. **Sign Up/Login**
   - Visit the homepage
   - Click "Sign Up" in the top right
   - Choose "Tourist" as your role
   - Complete your profile

2. **Browse Services**
   - Use the search bar on the homepage
   - Browse by category (Food, Events, Hotels, Tours)
   - Filter by location, price, rating, etc.

3. **Make a Booking**
   - Select a provider or service
   - Click "Book Now"
   - Fill in the booking details
   - Confirm your booking

4. **Manage Bookings**
   - Go to your Tourist Dashboard
   - View all bookings category-wise
   - Cancel or modify bookings
   - Add reviews after completion

### For Providers:

1. **Sign Up/Login**
   - Visit the homepage
   - Click "Sign Up"
   - Choose your provider type:
     - Food Provider
     - Event Manager
     - Hotel Manager
     - Tour Guide

2. **Complete Your Profile**
   - Add business information
   - Upload photos to gallery
   - Set your location and contact details
   - Get verified

3. **Add Services/Offers**
   - **Food Providers**: Add menu items and meal packages
   - **Event Managers**: Create events and set ticket prices
   - **Hotel Managers**: List rooms and set rates
   - **Tour Guides**: Create trip packages and tours

4. **Manage Bookings**
   - View incoming bookings
   - Accept/Reject requests
   - Update booking status
   - Communicate with tourists

## 👥 User Roles

### 🧳 Tourist
**Can:**
- Browse all providers and services
- Book food, events, hotels, and tours
- View booking history
- Cancel bookings (with policies)
- Add reviews and ratings
- Chat with providers
- Save favorites

**Dashboard Sections:**
- All Bookings (Overview)
- Food Orders
- Tour Bookings
- Event Bookings
- Hotel Bookings

### 🍔 Food Provider
**Can:**
- Add menu items
- Create meal packages
- Set pricing and availability
- Manage food orders
- Update order status
- View income reports

**Service Types:**
- **Menu Items**: Individual food items
- **Meal Packages**: Combo deals and packages

### 🎉 Event Manager
**Can:**
- Create events
- Set ticket prices
- Manage attendees
- Update event details
- View booking reports

**Service Types:**
- **Events**: Concerts, festivals, workshops, etc.
- **Tickets**: Ticket packages and tiers

### 🏨 Hotel Manager
**Can:**
- List hotel rooms
- Set room rates
- Manage bookings
- Update room availability
- View occupancy reports

**Service Types:**
- **Hotels**: Property listings
- **Rooms**: Individual room types

### 🗺️ Tour Guide
**Can:**
- Create trip packages
- Set tour itineraries
- Manage bookings
- Update tour status
- View booking reports

**Service Types:**
- **Trips**: Multi-day tours
- **Tours**: Day tours and experiences

## 📋 Booking Flows

### 1. Food Ordering Flow

#### Path 1: Browse Food Page
```
Browse Food → Select Package/Item → Add to Cart → Cart → Checkout → Confirmation
```

**Steps:**
1. Go to `/browse/food`
2. Switch between "Packages" and "Individual Items" tabs
3. Use filters (category, price, dietary info)
4. Click "Book Now" to add to cart
5. View cart and adjust quantities
6. Proceed to checkout
7. Fill delivery details
8. Confirm order

#### Path 2: Provider Page
```
Home → Provider Details → Menu Items/Packages → Add to Cart → Checkout
```

**Steps:**
1. Find food provider on homepage
2. Click "View Details"
3. Browse menu items or packages
4. Click "Book Now" on desired items
5. Complete cart checkout

**Booking Details Required:**
- Delivery date and time
- Delivery address
- Contact information
- Special requests/dietary restrictions
- Quantity

**Order Statuses:**
- `pending` - Order placed, awaiting confirmation
- `confirmed` - Provider confirmed the order
- `preparing` - Food is being prepared
- `ready` - Food is ready for pickup/delivery
- `delivered` - Order completed
- `cancelled` - Order cancelled

### 2. Event Booking Flow

#### Path 1: Browse Events Page
```
Browse Events → Event Details → Book Event → Fill Details → Confirmation
```

**Steps:**
1. Go to `/browse/events`
2. Filter by type, date, location, price
3. Click event card to view details
4. Click "Book Tickets"
5. Select number of tickets
6. Fill attendee information
7. Confirm booking

#### Path 2: Provider Page
```
Home → Provider Details → Events → Event Details → Book
```

**Booking Details Required:**
- Number of tickets
- Attendee information (name, email, age)
- Contact information
- Special requests
- Dietary requirements
- Accessibility needs

**Booking Statuses:**
- `pending` - Booking requested
- `confirmed` - Booking confirmed by organizer
- `checked_in` - Attendee checked in at event
- `completed` - Event finished
- `cancelled` - Booking cancelled

### 3. Hotel Booking Flow

#### Path 1: Browse Hotels Page
```
Browse Hotels → Hotel/Room Details → Book Room → Fill Details → Confirmation
```

**Steps:**
1. Go to `/browse/hotels`
2. Filter by location, price, rating, amenities
3. Click hotel card to view details
4. Select room type
5. Click "Book Now"
6. Choose dates and guests
7. Confirm booking

#### Path 2: Provider Page
```
Home → Provider Details → Rooms → Book Room → Confirmation
```

**Booking Details Required:**
- Check-in date
- Check-out date
- Number of guests
- Number of rooms
- Guest information
- Contact details
- Special requests
- Room preferences

**Booking Statuses:**
- `pending` - Booking requested
- `confirmed` - Booking confirmed
- `checked_in` - Guest checked in
- `checked_out` - Guest checked out
- `completed` - Stay completed
- `cancelled` - Booking cancelled

### 4. Tour Booking Flow

#### Path 1: Browse Tours Page
```
Browse Tours → Tour Details → Book Tour → Fill Details → Confirmation
```

**Steps:**
1. Go to `/browse/tours`
2. Filter by location, type, duration, price
3. Click tour card to view details
4. Click "Book This Tour"
5. Select dates and travelers
6. Fill traveler information
7. Confirm booking

#### Path 2: Provider Page
```
Home → Provider Details → Trip Packages → Book Tour → Confirmation
```

**Booking Details Required:**
- Tour date
- Number of travelers
- Traveler names
- Contact information
- Language preference
- Pickup location
- Special requests
- Dietary requirements
- Accessibility needs

**Booking Statuses:**
- `pending` - Booking requested
- `confirmed` - Tour confirmed by guide
- `in_progress` - Tour in progress
- `completed` - Tour finished
- `cancelled` - Booking cancelled

## 📊 Dashboard Guide

### Tourist Dashboard

**Location:** `/tourist/dashboard`

#### Features:
1. **Statistics Overview**
   - Total Bookings
   - Active Bookings
   - Completed Bookings
   - Total Spent

2. **Quick Actions**
   - Book Food Packages
   - Order Food
   - Book Hotels
   - Book Events

3. **Booking Tabs**
   - **All Bookings**: View all bookings across categories
   - **Food Orders**: Only food orders
   - **Tour Bookings**: Only tour bookings
   - **Event Bookings**: Only event bookings
   - **Hotel Bookings**: Only hotel reservations

4. **Search & Filter**
   - Search by booking ID, destination, name
   - Filter by status (pending, confirmed, completed, etc.)

5. **Booking Actions**
   - **View Details**: See complete booking information
   - **Cancel**: Cancel pending/confirmed bookings
   - **Add Review**: Rate and review completed services

6. **View Modes**
   - **List View**: See bookings as cards
   - **Calendar View**: See bookings on calendar

### Provider Dashboards

Each provider type has a specialized dashboard:

#### Food Provider Dashboard
- View all food orders
- Update order status
- Manage menu items
- View income reports
- Manage packages

#### Event Manager Dashboard
- View event bookings
- Manage events
- Update event status
- View attendee list
- Income reports

#### Hotel Manager Dashboard
- View room bookings
- Manage rooms
- Update availability
- Occupancy reports
- Income tracking

#### Tour Guide Dashboard
- View tour bookings
- Manage packages
- Update tour status
- Traveler information
- Income reports

## 🎨 UI/UX Features

### Design Elements:
1. **Color Coding**
   - 🍔 Orange: Food services
   - 🎉 Purple: Events
   - 🏨 Blue: Hotels
   - 🗺️ Green: Tours

2. **Status Indicators**
   - Yellow: Pending
   - Blue: Confirmed/In Progress
   - Green: Completed
   - Red: Cancelled

3. **Interactive Elements**
   - Hover effects on cards
   - Smooth transitions
   - Loading states
   - Success/Error notifications

4. **Responsive Design**
   - Mobile-friendly layouts
   - Touch-optimized buttons
   - Adaptive navigation

### Accessibility:
- Keyboard navigation
- Screen reader support
- High contrast colors
- Clear focus indicators
- Alt text for images

## ❓ FAQs

### General Questions

**Q: Do I need an account to browse services?**
A: No, you can browse all providers and services without an account. However, you need to sign up to make bookings.

**Q: What payment methods are accepted?**
A: Currently, the platform supports card, cash, and online payments. Specific methods depend on the provider.

**Q: Can I cancel my booking?**
A: Yes, you can cancel bookings from your dashboard. Cancellation policies vary by provider and service type.

**Q: How do I get a refund?**
A: Refunds are processed according to the provider's cancellation policy. Typically, cancellations made well in advance receive full refunds.

### Booking Questions

**Q: Can I modify my booking after confirmation?**
A: Modifications depend on the service type. Contact the provider through the chat feature or cancel and rebook.

**Q: How do I know my booking is confirmed?**
A: You'll receive a confirmation notification, and the booking status will update to "confirmed" in your dashboard.

**Q: Can I book for someone else?**
A: Yes, you can enter different contact information and traveler names when booking.

**Q: What if a provider doesn't respond to my booking?**
A: If a provider doesn't respond within 24-48 hours, the system may auto-cancel the booking and notify you.

### Food Orders

**Q: Can I track my food delivery?**
A: Yes, order status updates are shown in your dashboard (preparing, ready, out for delivery, delivered).

**Q: Can I modify my order after placing it?**
A: Contact the provider immediately through chat. Modifications depend on order status.

**Q: What if I have food allergies?**
A: Always specify allergies and dietary restrictions in the booking form.

### Events

**Q: Can I get a ticket refund?**
A: Event ticket refunds depend on the event organizer's policy and timing.

**Q: Will I receive tickets after booking?**
A: Digital tickets are sent to your email after booking confirmation.

**Q: Can I transfer my ticket to someone else?**
A: Contact the event organizer through the platform to discuss ticket transfers.

### Hotels

**Q: What's the check-in/check-out time?**
A: Standard times are usually 2 PM check-in and 11 AM check-out, but specific times are shown in hotel details.

**Q: Can I request early check-in or late check-out?**
A: Yes, select these options in the booking form. Approval depends on availability and may incur extra charges.

**Q: What if my room isn't ready at check-in?**
A: Contact the hotel manager. They should provide alternatives or temporary arrangements.

### Tours

**Q: What's included in the tour price?**
A: Tour inclusions vary. Check the package details for specifics (guide, transportation, meals, etc.).

**Q: What should I bring on the tour?**
A: Tour requirements are listed in the package details. Common items: comfortable shoes, water, sunscreen.

**Q: What happens if weather is bad on tour day?**
A: Contact your guide. Most tours have alternative plans or rescheduling options.

## 🆘 Getting Help

### Support Channels:
1. **In-App Chat**: Message providers directly
2. **Email Support**: Contact platform support
3. **Help Center**: Browse documentation
4. **FAQ Section**: Find quick answers

### Reporting Issues:
1. Go to your dashboard
2. Find the problematic booking
3. Click "Report Issue"
4. Describe the problem
5. Support team will respond within 24 hours

## 🔐 Safety & Trust

### For Tourists:
- All providers are verified
- Read reviews before booking
- Use platform messaging
- Report suspicious activity
- Secure payment processing

### For Providers:
- Verify tourists through bookings
- Set clear policies
- Respond promptly to inquiries
- Maintain service quality
- Build positive reviews

## 📱 Mobile Experience

The platform is fully optimized for mobile devices:
- Responsive design
- Touch-friendly buttons
- Mobile navigation
- Swipe gestures
- Fast loading times

## 🎯 Best Practices

### For Successful Bookings:
1. ✅ Book in advance
2. ✅ Read all details carefully
3. ✅ Communicate with providers
4. ✅ Arrive on time
5. ✅ Leave reviews
6. ✅ Report issues promptly

### For Provider Success:
1. ✅ Complete your profile
2. ✅ Add high-quality photos
3. ✅ Respond quickly to bookings
4. ✅ Keep availability updated
5. ✅ Provide excellent service
6. ✅ Encourage reviews

---

**Need more help?** Contact support at support@tourvana.com

**Last Updated**: 2025-10-10
**Version**: 1.0
