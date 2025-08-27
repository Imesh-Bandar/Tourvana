# Local Tour Guide Platform - Complete API Documentation
### Role-Based Access Matrix

| Resource      | Tourist         | Tour Guide      | Food Provider   | Event Manager    | Hotel Manager    | Admin      |
|---------------|----------------|-----------------|-----------------|------------------|------------------|------------|
| **Users**         | Read own profile | Read own profile | Read own profile | Read own profile | Read own profile | Full CRUD  |
| **Locations**     | Read             | Read             | Read             | Read             | Read             | Full CRUD  |
| **Tour Services** | Read             | Manage own tours | Read             | Read             | Read             | Full CRUD  |
| **Food Items**    | Read             | Read             | Manage own items | Read             | Read             | Full CRUD  |
| **Events**        | Read & Book      | Read             | Read             | Manage own events| Read             | Full CRUD  |
| **Hotel Rooms**   | Read & Book      | Read             | Read             | Read             | Manage own rooms | Full CRUD  |
| **Bookings**      | Manage own       | View provider    | View provider    | View provider    | View provider    | Full CRUD  |
| **Reviews**       | Write own        | Receive only     | Receive only     | Receive only     | Receive only     | Full CRUD  |
| **Payments**      | View own         | View received    | View received    | View received    | View received    | Full CRUD  |

**Legend:**  
- *Read*: Can view resource  
- *Manage own*: Can create, update, delete own resource  
- *View provider*: Can view bookings for own services  
- *Full CRUD*: Can create, read, update, delete any resource  
- *Receive only*: Can receive reviews/payments, cannot write  
- *Write own*: Can submit own reviews  
- *View received*: Can view payments received for own services

## Detailed Role-Based Access Control (RBAC)

### User Roles and Permissions

#### 1. Tourist
- **Profile Management**
  - View and edit own profile information
  - Change password and contact details
  - Upload profile picture
- **Bookings**
  - Create, view, modify, and cancel own bookings
  - View booking history
  - Download booking confirmations
- **Reviews**
  - Write reviews for used services
  - Edit/delete own reviews within 48 hours
- **Payments**
  - View own payment history
  - Access payment receipts
  - Request refunds for eligible bookings

#### 2. Tour Guide
- **Profile Management**
  - Manage professional profile
  - Update availability calendar
  - Set hourly rates and services
- **Tour Services**
  - Create and manage tour packages
  - Set tour schedules and capacity
  - Update tour descriptions and pricing
- **Bookings**
  - View bookings for their tours
  - Accept/reject booking requests
  - Manage tour schedule
- **Reviews**
  - Receive and view customer reviews
  - Respond to customer reviews
- **Payments**
  - View earnings and payment history
  - Track pending payments
  - Generate income reports

#### 3. Food Provider
- **Profile Management**
  - Manage business profile
  - Update operating hours
  - Set delivery zones
- **Menu Management**
  - Create/edit food items
  - Manage food categories
  - Set pricing and availability
- **Orders**
  - View and manage food orders
  - Update order status
  - Handle special requests
- **Reviews**
  - Receive customer feedback
  - Respond to reviews
- **Payments**
  - Track order payments
  - View earnings reports
  - Manage refund requests

#### 4. Event Manager
- **Profile Management**
  - Manage organization profile
  - Update event venue details
  - Set business hours
- **Event Management**
  - Create and publish events
  - Manage event capacity
  - Set ticket pricing
- **Bookings**
  - View event registrations
  - Manage attendee lists
  - Handle cancellations
- **Reviews**
  - Receive event feedback
  - Respond to attendee reviews
- **Payments**
  - Track ticket sales
  - Manage refund requests
  - Generate event reports

#### 5. Hotel Manager
- **Profile Management**
  - Manage hotel profile
  - Update facility information
  - Set check-in/out policies
- **Room Management**
  - Manage room inventory
  - Set room rates
  - Update availability
- **Bookings**
  - View room reservations
  - Manage check-ins/outs
  - Handle special requests
- **Reviews**
  - Receive guest reviews
  - Respond to feedback
- **Payments**
  - Track room payments
  - Manage deposits
  - Handle billing issues

#### 6. Admin
- **Full System Access**
  - Manage all user accounts
  - Override any system settings
  - Access all modules
- **User Management**
  - Create/edit/delete any user
  - Manage role assignments
  - Handle verification requests
- **Content Management**
  - Moderate all content
  - Remove inappropriate content
  - Manage system settings
- **Financial Operations**
  - Access all payment records
  - Process refunds
  - Generate system reports
- **Support Functions**
  - Handle user disputes
  - Manage system notifications
  - Monitor system performance

### Additional Access Controls

1. **Resource Ownership**
   - Users can only modify resources they own
   - Admin can modify any resource
   - View permissions may extend beyond ownership

2. **Time-Based Restrictions**
   - Review modifications limited to 48 hours
   - Booking cancellations subject to policy timeframes
   - Payment refunds limited by time windows

3. **Verification Requirements**
   - Service providers require verification before activation
   - Payment features require complete profile information
   - Premium features may require additional verification

