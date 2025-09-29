# Tourvana API Documentation

This document provides details about all API endpoints available in the Tourvana backend system.

## Table of Contents

1. [Authentication](#authentication)
2. [User Profile](#user-profile)
3. [User Management (Admin)](#user-management-admin)
4. [Tour Guide Booking API](#tour-guide-booking-api)
5. [Testing with Postman](#testing-with-postman)

---

## Authentication

### Register User

Register a new user in the system.

- **URL**: `/api/v1/auth/register`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john.doe@example.com",
    "password": "password123",
    "role": "tourist",  // tourist, tour_guide, food_provider, event_manager, hotel_manager
    "contact_number": "+1234567890",
    // For tour_guide role
    "tour_guide": {
      "specialization": "Historical Tours",
      "experience": 5,
      "languages": ["English", "French"],
      "certifications": ["Licensed Tour Guide", "First Aid Certified"],
      "availability": {
        "weekdays": true,
        "weekends": true
      },
      "hourlyRate": 50
    },
    // For tourist role
    "tourist": {
      "preferences": ["Historical", "Adventure", "Cultural"],
      "nationality": "USA",
      "passportNumber": "AB123456",
      "emergencyContact": {
        "name": "Jane Doe",
        "relationship": "Spouse",
        "phone": "+1234567891"
      }
    }
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Registration successful",
    "token": "jwt-token",
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist",
      "contact_number": "+1234567890",
      "verification_status": "pending"
    }
  }
  ```

### Login

Authenticate user and get token.

- **URL**: `/api/v1/auth/login`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "john.doe@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "token": "jwt-token",
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist"
    }
  }
  ```

### Logout

Log out user and clear auth cookie.

- **URL**: `/api/v1/auth/logout`
- **Method**: `POST`
- **Access**: Public
- **Response**:
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

### Forgot Password

Request a password reset email.

- **URL**: `/api/v1/auth/forgot-password`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "john.doe@example.com"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Password reset instructions sent to your email"
  }
  ```

### Reset Password

Reset password using token received via email.

- **URL**: `/api/v1/auth/reset-password/:token`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "password": "newPassword123",
    "confirmPassword": "newPassword123"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Password has been reset successfully"
  }
  ```

---

## User Profile

### Get Current User Profile

Retrieve the profile of the currently authenticated user.

- **URL**: `/api/v1/auth/me`
- **Method**: `GET`
- **Access**: Private (requires auth token)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist",
      "contact_number": "+1234567890",
      "profile_picture": "url-to-profile-picture",
      "last_login": "2023-01-01T12:00:00Z",
      "is_active": true,
      "verification_status": "verified",
      "created_at": "2023-01-01T10:00:00Z",
      "role_info": {
        "name": "tourist",
        "display_name": "Tourist",
        "description": "A traveler using the platform to find tours and experiences"
      },
      // Role-specific data based on user's primary role
      "tourist_data": { /* tourist specific data */ }
    }
  }
  ```

### Debug User Schema

Debug route to check user schema details (for development purposes).

- **URL**: `/api/v1/auth/debug`
- **Method**: `GET`
- **Access**: Private (requires auth token)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Response**:
  ```json
  {
    "success": true,
    "debug_info": {
      "user_id": "user-id",
      "schema_fields": ["field1", "field2", "..."],
      "has_primary_role_field": true,
      "primary_role_value": "tourist",
      "role_field_type": "string",
      "roles_data": ["tourist", "tour_guide", "..."]
    }
  }
  ```

---

## User Management (Admin)

### Get All Users

Get all users with their roles (admin only).

- **URL**: `/api/v1/admin/users`
- **Method**: `GET`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Response**:
  ```json
  {
    "success": true,
    "count": 10,
    "data": [
      {
        "_id": "user-id",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "primary_role": "tourist",
        "verification_status": "verified",
        "last_login": "2023-01-01T12:00:00Z",
        "created_at": "2023-01-01T10:00:00Z",
        "profile_picture": "url-to-profile-picture",
        "is_active": true,
        "role_details": { /* role specific details */ },
        "all_roles": ["tourist"]
      },
      // More users...
    ]
  }
  ```

### Get User Role Count

Get count of users by their roles (admin only).

- **URL**: `/api/v1/admin/users/role-count`
- **Method**: `GET`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "admin": 2,
      "tourist": 50,
      "tour_guide": 10,
      "food_provider": 15,
      "event_manager": 5,
      "hotel_manager": 8,
      "total": 90
    }
  }
  ```

### Get Pending Verifications by Provider Type

Get service providers pending verification of a specific type.

- **URL**: `/api/v1/admin/users/pending-verification/:providerType`
- **Method**: `GET`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **URL Parameters**:
  - `providerType`: One of `tour_guide`, `hotel_manager`, `food_provider`, `event_manager`
- **Query Parameters**:
  - `full`: If `true`, returns complete user data including role details
- **Response**:
  ```json
  {
    "success": true,
    "count": 5,
    "data": [
      {
        "_id": "user-id",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "primary_role": "tour_guide",
        "verification_status": "pending",
        "created_at": "2023-01-01T10:00:00Z",
        "profile_picture": "url-to-profile-picture",
        // If full=true, includes additional fields:
        "contact_number": "+1234567890",
        "last_login": "2023-01-01T12:00:00Z",
        "is_active": true,
        "role_details": { /* role specific details */ }
      },
      // More providers...
    ]
  }
  ```

### Get All Pending Verifications

Get all service providers pending verification (across all provider types).

- **URL**: `/api/v1/admin/users/pending-verification`
- **Method**: `GET`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Query Parameters**:
  - `full`: If `true`, returns complete user data including role details
- **Response**: Same as the endpoint for specific provider types but includes providers of all types.

### Verify Service Provider

Verify a service provider (tour guide, food provider, hotel manager, event manager).

- **URL**: `/api/v1/admin/users/verify/:providerType`
- **Method**: `PUT`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **URL Parameters**:
  - `providerType`: One of `tour_guide`, `hotel_manager`, `food_provider`, `event_manager`
- **Request Body**:
  ```json
  {
    "userId": "user-id",
    "approved": true, // or false to reject
    "reason": "Optional reason for rejection"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "tour guide verified successfully",
    "data": {
      "userId": "user-id",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "primary_role": "tour_guide",
      "verification_status": "verified",
      "approval_details": {
        "status": "approved",
        "date": "2023-01-02T10:00:00Z",
        "approved_by": "admin-id"
      }
    }
  }
  ```

### Approve Specific Provider

Approve a specific service provider by ID.

- **URL**: `/api/v1/admin/users/approve/:providerId`
- **Method**: `PUT`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **URL Parameters**:
  - `providerId`: ID of the provider to approve
- **Request Body**:
  ```json
  {
    "status": "approved", // approved, rejected, pending
    "comments": "Optional approval or rejection comments"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Provider John Doe (tour_guide) has been approved",
    "data": {
      "providerId": "user-id",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tour_guide",
      "verification_status": "verified"
    }
  }
  ```

### Approve Multiple Providers

Approve multiple service providers at once.

- **URL**: `/api/v1/admin/users/approve-bulk`
- **Method**: `PUT`
- **Access**: Private/Admin (requires admin role)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Request Body**:
  ```json
  {
    "providerIds": ["id1", "id2", "id3"],
    "status": "approved", // Optional, defaults to "approved"
    "comments": "Optional approval comments"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "processedCount": 3,
    "errorCount": 0,
    "successful": [
      {
        "providerId": "id1",
        "success": true,
        "message": "Provider has been approved"
      },
      // More successful approvals...
    ],
    "failed": [
      // Any failed approvals with error messages
    ]
  }
  ```

---

## Tour Guide Booking API

### Create Booking

Create a new tour guide booking.

- **URL**: `/api/v1/bookings`
- **Method**: `POST`
- **Access**: Private (requires auth token)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **Request Body**:
  ```json
  {
    "tourGuideId": "tour-guide-id",
    "tourDate": "2024-03-15T10:00:00Z"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Booking created",
    "booking": {
      "tourGuide": "tour-guide-id",
      "tourist": "user-id",
      "tourDate": "2024-03-15T10:00:00Z",
      "status": "pending",
      "paymentStatus": "unpaid",
      "createdAt": "2024-03-10T08:30:00Z"
    }
  }
  ```

### Get Guide Bookings

Get all bookings for a specific tour guide.

- **URL**: `/api/v1/bookings/guide/:id`
- **Method**: `GET`
- **Access**: Private (requires auth token)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **URL Parameters**:
  - `id`: Tour guide ID
- **Response**:
  ```json
  [
    {
      "tourGuide": {
        "name": "John Guide",
        "email": "john.guide@example.com"
      },
      "tourist": {
        "name": "Jane Tourist",
        "email": "jane.tourist@example.com"
      },
      "tourDate": "2024-03-15T10:00:00Z",
      "status": "pending",
      "paymentStatus": "unpaid",
      "createdAt": "2024-03-10T08:30:00Z"
    }
  ]
  ```

### Update Booking Status

Update the status of a booking.

- **URL**: `/api/v1/bookings/:id/status`
- **Method**: `PATCH`
- **Access**: Private (requires auth token)
- **Headers**:
  ```
  Authorization: Bearer <jwt-token>
  ```
- **URL Parameters**:
  - `id`: Booking ID
- **Request Body**:
  ```json
  {
    "status": "confirmed" // pending, confirmed, cancelled
  }
  ```
- **Response**:
  ```json
  {
    "message": "Booking status updated",
    "booking": {
      "tourGuide": "tour-guide-id",
      "tourist": "user-id",
      "tourDate": "2024-03-15T10:00:00Z",
      "status": "confirmed",
      "paymentStatus": "unpaid",
      "createdAt": "2024-03-10T08:30:00Z"
    }
  }
  ```

---

## Testing with Postman

### Setup Environment

1. Create a new environment in Postman:
   - Name: `Tourvana-Local`
   - Add variables:
     ```
     BASE_URL: http://localhost:8085
     TOKEN: <empty> (will be filled after login)
     ```

### Authentication Steps

1. Login to get token:
   - Method: `POST`
   - URL: `{{BASE_URL}}/api/v1/auth/login`
   - Body (raw JSON):
     ```json
     {
       "email": "your.email@example.com",
       "password": "yourpassword"
     }
     ```
   - After successful login, copy the token from response and set it to the `TOKEN` environment variable

2. Set up Authorization:
   - In the Headers tab of each request, add:
     ```
     Authorization: Bearer {{TOKEN}}
     ```

### Testing Tour Guide Booking Endpoints

1. Create Booking:
   - Method: `POST`
   - URL: `{{BASE_URL}}/api/v1/bookings`
   - Headers:
     ```
     Content-Type: application/json
     Authorization: Bearer {{TOKEN}}
     ```
   - Body:
     ```json
     {
       "tourGuideId": "<tour-guide-id>",
       "tourDate": "2024-03-15T10:00:00Z"
     }
     ```

2. Get Guide Bookings:
   - Method: `GET`
   - URL: `{{BASE_URL}}/api/v1/bookings/guide/<guide-id>`
   - Headers:
     ```
     Authorization: Bearer {{TOKEN}}
     ```

3. Update Booking Status:
   - Method: `PATCH`
   - URL: `{{BASE_URL}}/api/v1/bookings/<booking-id>/status`
   - Headers:
     ```
     Content-Type: application/json
     Authorization: Bearer {{TOKEN}}
     ```
   - Body:
     ```json
     {
       "status": "confirmed"
     }
     ```

### Common Issues and Solutions

1. Authentication Errors (401):
   - Check if token is properly set in environment
   - Token might be expired - login again
   - Ensure Bearer prefix is included

2. Not Found Errors (404):
   - Verify the IDs used in URLs are correct
   - Check if the resource exists

3. Validation Errors (400):
   - Ensure all required fields are included
   - Check date format for tourDate
   - Verify status values are valid (pending/confirmed/cancelled)