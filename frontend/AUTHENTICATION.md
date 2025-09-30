# Authentication System Documentation

## Overview

The Tourvana platform implements a comprehensive role-based authentication system that supports multiple user types with different attributes and permissions.

## User Roles

### 1. Tourist
- **Purpose**: End users who book tours, food, events, and hotels
- **Verification**: Auto-verified upon registration
- **Attributes**:
  - Nationality
  - Preferred language
  - Interests (array)
  - Registration date

### 2. Tour Guide
- **Purpose**: Professional guides offering tour services
- **Verification**: Requires admin approval
- **Attributes**:
  - Experience level (beginner/intermediate/expert)
  - Bio
  - Languages spoken (array)
  - License number
  - Verification documents (array)
  - Specializations (array)
  - Hourly rate
  - Approval status (pending/approved/rejected)

### 3. Food Provider
- **Purpose**: Restaurants and food businesses
- **Verification**: Requires admin approval
- **Attributes**:
  - Business name
  - Description
  - Cuisine type (array)
  - License number
  - Delivery areas (array)
  - Approval status (pending/approved/rejected)

### 4. Event Manager
- **Purpose**: Organizations managing events
- **Verification**: Requires admin approval
- **Attributes**:
  - Organization name
  - Description
  - License number
  - Event categories (array)
  - Approval status (pending/approved/rejected)

### 5. Hotel Manager
- **Purpose**: Hotel and accommodation providers
- **Verification**: Requires admin approval
- **Attributes**:
  - Hotel name
  - Description
  - License number
  - Facilities (array)
  - Approval status (pending/approved/rejected)

### 6. Admin
- **Purpose**: Platform administrators
- **Verification**: Pre-verified
- **Attributes**:
  - Admin level (basic/super)
  - Assigned date

## Registration Flow

### Step 1: Role Selection
Users select their role from available options:
- Tourist 🧳
- Food Provider 🍽️
- Hotel Manager 🏨
- Event Provider 🎉
- Tour Guide 🗺️

### Step 2: Basic Information
Common information for all users:
- Full name (required)
- Email address (required, unique)
- Contact number (optional)
- Password (required, minimum 6 characters)
- Confirm password (required, must match)

### Step 3: Role-Specific Details
Additional information based on selected role.

**Tourists** skip this step and are directly registered.

**Service Providers** (Tour Guide, Food Provider, Event Manager, Hotel Manager) provide:
- Business/Organization information
- License details
- Specializations/Services offered
- Other role-specific attributes

## Login Flow

1. User enters email and password
2. System validates credentials
3. JWT token generated and stored in localStorage
4. User redirected to role-specific dashboard:
   - Admin → `/admin/dashboard`
   - Tourist → `/tourist/dashboard`
   - Others → `/{role}/dashboard`

## Authentication Context

The `AuthContext` provides:

```javascript
{
  user,              // Current user object
  loading,           // Loading state
  error,             // Error messages
  login,             // Login function
  register,          // Registration function
  logout,            // Logout function
  updateUser,        // Update user function
  isAuthenticated    // Boolean authentication status
}
```

## Protected Routes

Routes are protected using the `ProtectedRoute` component:

```jsx
<ProtectedRoute allowedRoles={['admin']}>
  <AdminDashboard />
</ProtectedRoute>
```

**Features**:
- Shows loading spinner during auth check
- Redirects to `/signin` if not authenticated
- Redirects to `/unauthorized` if role not permitted
- Supports multiple allowed roles

## Token Management

### Storage
- Tokens stored in `localStorage` with key `token`
- Automatically included in API requests via `Authorization` header

### Expiration
- JWT tokens expire after 24 hours
- User must re-login after expiration

### Security
- HTTP-only cookies used in backend
- CORS configured for secure communication
- Passwords hashed with bcrypt (10 salt rounds)

## API Endpoints

### Authentication
```
POST /auth/register        - Register new user
POST /auth/login          - Login user
GET  /auth/me            - Get current user profile
PUT  /auth/edit/profile  - Update user profile
POST /auth/logout        - Logout user
```

### Password Management
```
POST /auth/forgot-password        - Request password reset
POST /auth/reset-password/:token  - Reset password with token
```

### Admin Operations
```
GET /admin/users                      - Get all users
GET /admin/users/statistics           - Get user statistics
GET /admin/users/pending-verification - Get pending approvals
PUT /admin/users/verify/:providerId   - Approve/reject provider
PUT /admin/users/approve-bulk         - Bulk approve providers
```

## User Verification Process

### For Tourists
- **Automatic**: Verified immediately upon registration
- **Access**: Full platform access immediately

### For Service Providers
1. **Registration**: Account created with `pending` verification status
2. **Admin Review**: Admin reviews profile and documents
3. **Decision**: Admin approves or rejects application
4. **Notification**: User notified of decision
5. **Access**: Upon approval, provider can create listings

## Password Requirements

- Minimum 6 characters
- Must contain:
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character

## Session Management

### Login
- JWT token generated with 24-hour expiry
- Token stored in localStorage
- Cookie set with httpOnly flag

### Logout
- Token removed from localStorage
- Cookie cleared from browser
- User redirected to signin page

### Auto-login
- On page load, app checks for existing token
- If valid token exists, user automatically logged in
- If token invalid/expired, user remains logged out

## Error Handling

### Common Errors
- **401 Unauthorized**: Invalid credentials or expired token
- **403 Forbidden**: Account not verified or insufficient permissions
- **409 Conflict**: Email already registered
- **422 Validation Error**: Invalid input data

### User Feedback
- Error messages displayed in red alert boxes
- Success messages shown in green alert boxes
- Loading states indicated with spinners

## Security Best Practices

1. **Password Security**
   - Never stored in plain text
   - Hashed with bcrypt before storage
   - Not returned in API responses

2. **Token Security**
   - JWTs signed with secret key
   - Short expiration time (24 hours)
   - Secure transmission via HTTPS

3. **Input Validation**
   - Client-side validation for UX
   - Server-side validation for security
   - Sanitization of user inputs

4. **Role-Based Access**
   - Routes protected by role
   - API endpoints validate user role
   - Admin operations require admin role

## Multi-Factor Authentication (Future)

Planned features:
- Email verification on signup
- Two-factor authentication (2FA)
- SMS verification for providers
- Biometric authentication support

## Account Management

### Profile Updates
- Users can update their profile information
- Email changes require verification
- Password changes require current password

### Account Deactivation
- Users can request account deactivation
- Admins can deactivate user accounts
- Deactivated accounts cannot login

### Data Export
- Users can request data export (GDPR compliance)
- Admins can generate user reports

## Testing Credentials

For development/testing:

```
Admin:
Email: admin@tourvana.com
Password: Admin123!

Tourist:
Email: tourist@tourvana.com
Password: Tourist123!

Tour Guide:
Email: guide@tourvana.com
Password: Guide123!
```

## Troubleshooting

### Cannot Login
1. Check email/password correctness
2. Verify account is active
3. Clear browser cache and cookies
4. Check if account requires verification

### Token Expired
- Simply login again
- Token automatically refreshed on login

### Role Access Denied
- Verify user role in database
- Check if route allows user's role
- Contact admin if role incorrect

## API Integration Example

```javascript
// Login
const response = await authAPI.login({
  email: 'user@example.com',
  password: 'password123'
});

// Access token
const token = response.token;

// Get current user
const userResponse = await authAPI.getCurrentUser();
const user = userResponse.data.user;
```

## Conclusion

The Tourvana authentication system provides a robust, secure, and user-friendly experience for all user types. The multi-step registration process ensures complete user profiles while maintaining simplicity for end-users (tourists) and thoroughness for service providers.