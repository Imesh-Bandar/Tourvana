# Event Manager Ticket Management System - Quick Start Guide

## Overview

The Ticket Management System allows Event Managers to create and manage multiple ticket types for their events. Each ticket can have different prices, quantities, benefits, and availability periods.

## Ticket Model Structure

```javascript
{
  event_id: ObjectId,           // Reference to the event
  manager_id: ObjectId,          // Automatically set from authenticated user
  ticket_name: String,           // e.g., "VIP Pass", "Early Bird", "Student"
  ticket_type: String,           // vip, standard, early_bird, group, student, senior, general, premium, other
  description: String,           // Ticket description
  price: Number,                 // Ticket price
  quantity: Number,              // Total available tickets
  sold_count: Number,            // Number of tickets sold (default: 0)
  available_from: Date,          // When tickets become available for sale
  available_until: Date,         // When tickets stop being available
  benefits: [String],            // List of benefits (e.g., ["Front row seating", "Backstage access"])
  restrictions: [String],        // List of restrictions
  is_active: Boolean,            // Whether ticket is currently active
  max_per_booking: Number,       // Maximum tickets per booking
  min_per_booking: Number,       // Minimum tickets per booking
  
  // Virtual fields (auto-calculated)
  available_quantity: Number,    // quantity - sold_count
  is_sold_out: Boolean,          // sold_count >= quantity
  is_available: Boolean          // Checks active status, dates, and inventory
}
```

## API Endpoints

### Base URL
```
http://localhost:8085/api/v1/event-manager/tickets
```

### Authentication
All endpoints require:
- **Header:** `Authorization: Bearer <JWT_TOKEN>`
- **Role:** event_manager

---

### 1. Get All Tickets
Get all tickets for the authenticated event manager.

**Endpoint:** `GET /api/v1/event-manager/tickets`

**Optional Query Params:**
- `event_id` - Filter tickets by specific event

**Example:**
```javascript
// Get all tickets
const response = await api.ticketManagement.getMyTickets();

// Get tickets for specific event
const response = await api.ticketManagement.getMyTickets({ event_id: '507f...' });
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "data": {
    "tickets": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "event_id": {
          "title": "Tech Conference 2024",
          "event_date": "2024-06-15",
          "location": "Convention Center"
        },
        "ticket_name": "VIP Pass",
        "ticket_type": "vip",
        "price": 299,
        "quantity": 50,
        "sold_count": 15,
        "available_quantity": 35,
        "is_sold_out": false,
        "is_available": true,
        "benefits": ["Front row seating", "Meet & greet", "Lunch included"]
      }
    ]
  }
}
```

---

### 2. Get Tickets by Event
Get all tickets for a specific event.

**Endpoint:** `GET /api/v1/event-manager/tickets/event/:eventId`

**Example:**
```javascript
const response = await api.ticketManagement.getTicketsByEvent('507f1f77bcf86cd799439011');
```

---

### 3. Get Single Ticket
Get details of a specific ticket.

**Endpoint:** `GET /api/v1/event-manager/tickets/:id`

**Example:**
```javascript
const response = await api.ticketManagement.getTicketById('507f1f77bcf86cd799439011');
```

---

### 4. Create Ticket
Create a new ticket for an event.

**Endpoint:** `POST /api/v1/event-manager/tickets`

**Required Fields:**
- `event_id`
- `ticket_name`
- `price`
- `quantity`

**Example:**
```javascript
const ticketData = {
  event_id: '507f1f77bcf86cd799439011',
  ticket_name: 'VIP Pass',
  ticket_type: 'vip',
  description: 'VIP access with premium benefits',
  price: 299,
  quantity: 50,
  available_from: '2024-01-01T00:00:00Z',
  available_until: '2024-06-14T23:59:59Z',
  benefits: [
    'Front row seating',
    'Backstage access',
    'Meet & greet with speakers',
    'Lunch and refreshments included',
    'Event swag bag'
  ],
  restrictions: [
    'Non-refundable after event starts',
    'Valid photo ID required at entry'
  ],
  is_active: true,
  max_per_booking: 5,
  min_per_booking: 1
};

const response = await api.ticketManagement.createTicket(ticketData);
```

**Response:**
```json
{
  "success": true,
  "message": "Ticket created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "event_id": "507f...",
    "manager_id": "507f...",
    "ticket_name": "VIP Pass",
    ...
  }
}
```

---

### 5. Update Ticket
Update an existing ticket.

**Endpoint:** `PUT /api/v1/event-manager/tickets/:id`

**Example:**
```javascript
const updatedData = {
  price: 249,  // Reduced price
  quantity: 75  // Increased quantity
};

const response = await api.ticketManagement.updateTicket(ticketId, updatedData);
```

---

### 6. Delete Ticket
Delete a ticket.

**Endpoint:** `DELETE /api/v1/event-manager/tickets/:id`

**Example:**
```javascript
const response = await api.ticketManagement.deleteTicket(ticketId);
```

**Response:**
```json
{
  "success": true,
  "message": "Ticket deleted successfully"
}
```

---

### 7. Toggle Ticket Availability
Enable or disable ticket sales.

**Endpoint:** `PATCH /api/v1/event-manager/tickets/:id/toggle-availability`

**Example:**
```javascript
const response = await api.ticketManagement.toggleTicketAvailability(ticketId);
```

**Response:**
```json
{
  "success": true,
  "message": "Ticket activated successfully",
  "data": {
    "_id": "507f...",
    "is_active": true,
    ...
  }
}
```

---

### 8. Get Ticket Statistics
Get sales statistics for a ticket.

**Endpoint:** `GET /api/v1/event-manager/tickets/:id/statistics`

**Example:**
```javascript
const response = await api.ticketManagement.getTicketStatistics(ticketId);
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total_quantity": 50,
    "sold_count": 15,
    "available_quantity": 35,
    "revenue": 4485,  // sold_count * price
    "is_sold_out": false,
    "is_available": true
  }
}
```

---

## Common Use Cases

### 1. Create Different Ticket Tiers for an Event

```javascript
// Early Bird Ticket
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: 'Early Bird',
  ticket_type: 'early_bird',
  price: 149,
  quantity: 100,
  available_until: '2024-03-31T23:59:59Z',
  benefits: ['20% discount', 'Priority seating']
});

// Standard Ticket
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: 'Standard Admission',
  ticket_type: 'standard',
  price: 199,
  quantity: 300,
  benefits: ['General admission', 'Event materials']
});

// VIP Ticket
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: 'VIP Pass',
  ticket_type: 'vip',
  price: 299,
  quantity: 50,
  benefits: [
    'Front row seating',
    'Meet & greet',
    'Lunch included',
    'Exclusive swag'
  ],
  max_per_booking: 2
});
```

### 2. Student/Senior Discounts

```javascript
// Student Ticket
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: 'Student Pass',
  ticket_type: 'student',
  price: 99,
  quantity: 50,
  restrictions: [
    'Valid student ID required',
    'One ticket per student'
  ],
  max_per_booking: 1
});

// Senior Ticket
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: 'Senior Citizen',
  ticket_type: 'senior',
  price: 99,
  quantity: 30,
  restrictions: ['Age 60+ only', 'ID verification required']
});
```

### 3. Group Tickets

```javascript
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: 'Group Package',
  ticket_type: 'group',
  price: 799,  // 5 tickets for the price of 4
  quantity: 20,
  description: 'Save 20% when you buy for 5 people',
  min_per_booking: 5,
  max_per_booking: 10,
  benefits: ['Group discount', 'Reserved seating together']
});
```

### 4. Flash Sale

```javascript
await api.ticketManagement.createTicket({
  event_id: eventId,
  ticket_name: '24-Hour Flash Sale',
  ticket_type: 'early_bird',
  price: 99,
  quantity: 50,
  available_from: new Date(),
  available_until: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  benefits: ['50% off regular price', 'Limited time only']
});
```

---

## Frontend Implementation Example

### React Component

```jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const TicketManagement = ({ eventId }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, [eventId]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await api.ticketManagement.getTicketsByEvent(eventId);
      if (response.success) {
        setTickets(response.data.tickets);
      }
    } catch (error) {
      toast.error('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (ticketData) => {
    try {
      const data = { ...ticketData, event_id: eventId };
      const response = await api.ticketManagement.createTicket(data);
      if (response.success) {
        toast.success('Ticket created successfully!');
        fetchTickets();
        setShowForm(false);
      }
    } catch (error) {
      toast.error('Failed to create ticket');
    }
  };

  const handleToggleAvailability = async (ticketId) => {
    try {
      await api.ticketManagement.toggleTicketAvailability(ticketId);
      toast.success('Ticket status updated!');
      fetchTickets();
    } catch (error) {
      toast.error('Failed to update ticket');
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;
    
    try {
      await api.ticketManagement.deleteTicket(ticketId);
      toast.success('Ticket deleted successfully!');
      fetchTickets();
    } catch (error) {
      toast.error('Failed to delete ticket');
    }
  };

  return (
    <div>
      <h2>Manage Tickets</h2>
      <button onClick={() => setShowForm(true)}>
        Create New Ticket
      </button>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <div key={ticket._id} className="ticket-card">
              <h3>{ticket.ticket_name}</h3>
              <p>Type: {ticket.ticket_type}</p>
              <p>Price: ${ticket.price}</p>
              <p>Available: {ticket.available_quantity} / {ticket.quantity}</p>
              <p>Sold: {ticket.sold_count}</p>
              <p>Revenue: ${ticket.sold_count * ticket.price}</p>
              
              <div className="actions">
                <button onClick={() => handleToggleAvailability(ticket._id)}>
                  {ticket.is_active ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => handleDeleteTicket(ticket._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <TicketForm 
          onSave={handleCreateTicket}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default TicketManagement;
```

---

## Best Practices

1. **Pricing Strategy**
   - Create early bird tickets at discounted prices
   - Offer student/senior discounts to increase accessibility
   - Use group packages to encourage bulk purchases
   - Consider VIP tiers for premium experiences

2. **Inventory Management**
   - Set realistic quantities based on venue capacity
   - Don't oversell - always validate available_quantity
   - Monitor sold_count regularly
   - Use is_sold_out virtual field to prevent overselling

3. **Time-Limited Sales**
   - Use `available_from` and `available_until` for flash sales
   - Set early bird deadlines to create urgency
   - End sales before event date for logistics

4. **Benefits & Restrictions**
   - Clearly list what's included with each ticket
   - State any age, ID, or other requirements
   - Set appropriate min/max per booking limits

5. **Status Management**
   - Use `is_active` to temporarily pause sales
   - Don't delete tickets that have sales - deactivate instead
   - Keep tickets for historical records and reporting

---

## Error Handling

Common errors and solutions:

1. **"Event not found or unauthorized"**
   - Ensure the event belongs to the authenticated manager
   - Verify event_id is valid ObjectId

2. **"Invalid ticket ID format"**
   - Check that ticket ID is a valid MongoDB ObjectId

3. **Validation Errors**
   - Ensure required fields are provided
   - Check that numbers are positive
   - Verify dates are in correct format

---

## Next Steps

1. Integrate tickets with booking system
2. Add ticket selection UI for tourists
3. Implement ticket scanning/validation at events
4. Add detailed sales reports and analytics
5. Create email notifications for ticket purchasers

## Support

For issues or questions, refer to:
- Main implementation guide: `/workspace/IMPLEMENTATION_SUMMARY.md`
- API documentation: `/workspace/API_DOCUMENTATION.md`
- Backend code: `/workspace/backend/src/controller/EventManager/ticketController.js`
