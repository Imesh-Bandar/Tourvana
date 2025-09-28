# Tourvana API Documentation

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/tourvana/api)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A comprehensive RESTful API for the Tourvana tourism platform, providing endpoints for user management, authentication, food services, and administrative operations.

## Table of Contents

1. [Authentication](#authentication)
2. [User Profile](#user-profile)
3. [User Management (Admin)](#user-management-admin)
4. [Food Item Managment(FoodProvider)](#food-item-managment-foodprovider)
5. [Food Order Managment(FoodProvider)](#food-order-managment-foodprovider)
6. [Food Package Managment(FoodProvider)](#food-package-managment-foodprovider)
7. [Food Review Managment(FoodProvider)](#food-review-managment-foodprovider)
8. [Payment Gateway Integration](#payment-gateway-integration)
9. [Google Maps & Location Services](#google-maps--location-services)
- [Overview](#overview)
- [Authentication](#authentication)
- [Rate Limiting](#rate-limiting)
- [Error Handling](#error-handling)
- [Endpoints](#endpoints)
  - [Authentication & User Management](#authentication--user-management)
  - [User Profile Management](#user-profile-management)
  - [Administrative Operations](#administrative-operations)
  - [Food Provider Services](#food-provider-services)
- [Status Codes](#status-codes)
- [Examples](#examples)

---

## Overview

### Base URL
```
Production: https://api.tourvana.com/api/v1
Development: http://localhost:3000/api/v1
```

### Content Type
All requests and responses use `application/json` content type unless specified otherwise.

### Authentication
The API uses JWT (JSON Web Token) based authentication. Include the token in the `Authorization` header:
```
Authorization: Bearer <your-jwt-token>
```

### Versioning
API versioning is handled through URL path (`/api/v1/`). Current version: `v1.0.0`

---

## Rate Limiting

| Endpoint Type | Limit | Window |
|--------------|-------|---------|
| Authentication | 5 requests | 15 minutes |
| General API | 100 requests | 15 minutes |
| Admin Operations | 50 requests | 15 minutes |

Rate limit headers are included in all responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1640995200
```

---

## Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data provided",
    "details": [
      {
        "field": "email",
        "message": "Valid email is required"
      }
    ],
    "timestamp": "2023-12-01T10:00:00Z",
    "path": "/api/v1/auth/register"
  }
}
```

### Common Error Codes
- `VALIDATION_ERROR` - Invalid request data
- `AUTHENTICATION_REQUIRED` - Missing or invalid token
- `AUTHORIZATION_FAILED` - Insufficient permissions
- `RESOURCE_NOT_FOUND` - Requested resource doesn't exist
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `INTERNAL_SERVER_ERROR` - Server error

---

## Endpoints

## Authentication & User Management

### Register User

Creates a new user account with role-specific data.

**Endpoint:** `POST /auth/register`

**Access:** Public

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "Password123!",
  "role": "tourist",
  "contact_number": "+1234567890",
  "tourist": {
    "preferences": ["adventure", "culture"],
    "budget_range": "medium",
    "travel_style": "backpacker"
  }
}
```

**Field Validation:**
- `name`: Required, 2-50 characters
- `email`: Required, valid email format, unique
- `password`: Required, minimum 8 characters, must contain uppercase, lowercase, number, and special character
- `role`: Required, enum: `tourist`, `tour_guide`, `food_provider`, `event_manager`, `hotel_manager`
- `contact_number`: Required, valid phone format

**Success Response:** `201 Created`
```json
{
  "success": true,
  "message": "Registration successful. Please check your email for verification.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist",
      "contact_number": "+1234567890",
      "verification_status": "pending",
      "created_at": "2023-12-01T10:00:00Z"
    }
  }
}
```

**Error Responses:**

`400 Bad Request` - Validation Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email already exists",
    "timestamp": "2023-12-01T10:00:00Z"
  }
}
```

---

### Login

Authenticates user credentials and returns access token.

**Endpoint:** `POST /auth/login`

**Access:** Public

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "Password123!"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist",
      "verification_status": "verified",
      "last_login": "2023-12-01T10:00:00Z"
    }
  }
}
```

**Error Responses:**

`401 Unauthorized` - Invalid Credentials
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_FAILED",
    "message": "Invalid email or password"
  }
}
```

`403 Forbidden` - Account Not Verified
```json
{
  "success": false,
  "error": {
    "code": "ACCOUNT_NOT_VERIFIED",
    "message": "Please verify your email before logging in"
  }
}
```

---

### Logout

Invalidates the current session and clears authentication cookies.

**Endpoint:** `POST /auth/logout`

**Access:** Public

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Forgot Password

Initiates password reset process by sending reset link to user's email.

**Endpoint:** `POST /auth/forgot-password`

**Access:** Public

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password reset instructions sent to your email"
}
```

**Rate Limit:** 3 requests per email per hour

---

### Reset Password

Resets user password using the token received via email.

**Endpoint:** `POST /auth/reset-password/:token`

**Access:** Public

**URL Parameters:**
- `token`: Password reset token (required)

**Request Body:**
```json
{
  "password": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password has been reset successfully"
}
```

**Error Responses:**

`400 Bad Request` - Invalid or Expired Token
```json
{
  "success": false,
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Password reset token is invalid or has expired"
  }
}
```

---

## User Profile Management

### Get Current User Profile

Retrieves the complete profile of the authenticated user.

**Endpoint:** `GET /auth/me`

**Access:** Private (Authentication Required)

**Request Headers:**
```
Authorization: Bearer <jwt-token>
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist",
      "contact_number": "+1234567890",
      "profile_picture": "https://cdn.tourvana.com/profiles/user123.jpg",
      "verification_status": "verified",
      "is_active": true,
      "last_login": "2023-12-01T10:00:00Z",
      "created_at": "2023-11-01T10:00:00Z",
      "updated_at": "2023-12-01T09:30:00Z",
      "role_info": {
        "name": "tourist",
        "display_name": "Tourist",
        "description": "A traveler using the platform to find tours and experiences"
      },
      "tourist_data": {
        "preferences": ["adventure", "culture"],
        "budget_range": "medium",
        "travel_style": "backpacker",
        "visited_places": 5,
        "reviews_count": 12
      }
    }
  }
}
```

---

### Update User Profile

Updates user profile information.

**Endpoint:** `PUT /auth/profile`

**Access:** Private (Authentication Required)

**Request Body:**
```json
{
  "name": "John Smith",
  "contact_number": "+1234567891",
  "profile_picture": "https://cdn.tourvana.com/profiles/newpic.jpg",
  "tourist_data": {
    "preferences": ["adventure", "culture", "food"],
    "budget_range": "high"
  }
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      // Updated user object
    }
  }
}
```

---

## Administrative Operations

### Get All Users

Retrieves paginated list of all users with filtering and sorting options.

**Endpoint:** `GET /admin/users`

**Access:** Private/Admin

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `role`: Filter by user role
- `status`: Filter by verification status
- `search`: Search in name or email
- `sort`: Sort field (default: created_at)
- `order`: Sort order (asc/desc, default: desc)

**Example Request:**
```
GET /admin/users?page=1&limit=20&role=tourist&status=verified&search=john&sort=name&order=asc
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "pagination": {
    "current_page": 1,
    "total_pages": 5,
    "total_count": 87,
    "limit": 20,
    "has_next": true,
    "has_previous": false
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "tourist",
      "verification_status": "verified",
      "is_active": true,
      "last_login": "2023-12-01T10:00:00Z",
      "created_at": "2023-11-01T10:00:00Z",
      "profile_picture": "https://cdn.tourvana.com/profiles/user123.jpg"
    }
  ]
}
```

---

### Get User Statistics

Retrieves comprehensive user statistics by role.

**Endpoint:** `GET /admin/users/statistics`

**Access:** Private/Admin

**Success Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total_users": 187,
    "by_role": {
      "admin": 3,
      "tourist": 125,
      "tour_guide": 22,
      "food_provider": 18,
      "event_manager": 12,
      "hotel_manager": 7
    },
    "by_status": {
      "verified": 156,
      "pending": 28,
      "rejected": 3
    },
    "by_activity": {
      "active": 167,
      "inactive": 20
    },
    "recent_registrations": {
      "today": 5,
      "this_week": 23,
      "this_month": 87
    }
  }
}
```

---

### Get Pending Verifications

Retrieves service providers pending verification with filtering options.

**Endpoint:** `GET /admin/users/pending-verification`

**Access:** Private/Admin

**Query Parameters:**
- `provider_type`: Filter by provider type (`tour_guide`, `hotel_manager`, `food_provider`, `event_manager`)
- `full`: Include complete user data (true/false, default: false)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

**Success Response:** `200 OK`
```json
{
  "success": true,
  "pagination": {
    "current_page": 1,
    "total_pages": 3,
    "total_count": 28,
    "limit": 10
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "jane.smith@example.com",
      "role": "tour_guide",
      "verification_status": "pending",
      "created_at": "2023-11-25T14:30:00Z",
      "application_date": "2023-11-25T14:30:00Z",
      "documents_submitted": 4,
      "role_details": {
        "experience_years": 5,
        "specializations": ["cultural tours", "adventure tours"],
        "languages": ["English", "Sinhala", "Tamil"],
        "license_number": "TG12345"
      }
    }
  ]
}
```

---

### Approve/Reject Service Provider

Approves or rejects service provider verification.

**Endpoint:** `PUT /admin/users/verify/:providerId`

**Access:** Private/Admin

**URL Parameters:**
- `providerId`: ID of the provider to verify

**Request Body:**
```json
{
  "status": "approved",
  "comments": "All documents verified successfully",
  "reviewer_notes": "License verified with tourism board"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Provider Jane Smith has been approved successfully",
  "data": {
    "provider_id": "507f1f77bcf86cd799439012",
    "name": "Jane Smith",
    "role": "tour_guide",
    "verification_status": "approved",
    "approved_at": "2023-12-01T10:00:00Z",
    "approved_by": "507f1f77bcf86cd799439001",
    "reviewer_comments": "All documents verified successfully"
  }
}
```

---

### Bulk Approve Providers

Approves multiple service providers simultaneously.



### Search Food Items by Category

Retrieve all food items that belong to a specific category.

* **URL**: `/api/v1/food-provider/menu/category/search/?category=<category>`
* **Method**: `GET`
* **Access**: Private (Food Provider)

**Query Parameters**:

* `category` (string, required) – Category name to filter food items (e.g., `breakfast`, `lunch`, `dinner`, `dessert`).

**Response**:

```json
{
  "success": true,
  "count": 3,
  "data": [
    {
      "_id": "68d842bda57c1021effa8576",
      "provider_id": "68b3189aa2cc055ee1689e1c",
      "name": "String Hoppers",
      "description": "Steamed rice flour noodles, served with coconut milk gravy or curry",
      "price": {
        "$numberDecimal": "10.50"
      },
      "category": "breakfast",
      "image_url": "https://example.com/food/string_hoppers.jpg",
      "is_available": true,
      "ingredients": [
        "rice flour",
        "coconut milk"
      ],
      "dietary_info": [
        "gluten_free"
      ],
      "__v": 0
    },
    {
      "_id": "68d8437ca57c1021effa8579",
      "provider_id": "68b3189aa2cc055ee1689e1c",
      "name": "Hoppers (Appa)",
      "description": "Bowl-shaped pancakes made from fermented rice flour, often served with egg or coconut sambol",
      "price": {
        "$numberDecimal": "5.00"
      },
      "category": "breakfast",
      "image_url": "https://example.com/food/hoppers.jpg",
      "is_available": true,
      "ingredients": [
        "rice flour",
        "coconut milk",
        "yeast",
        "egg"
      ],
      "dietary_info": [
        "gluten_free"
      ],
      "__v": 0
    },
    {
      "_id": "68d84390a57c1021effa857c",
      "provider_id": "68b3189aa2cc055ee1689e1c",
      "name": "Kiribath",
      "description": "Sri Lankan milk rice, traditionally eaten with lunu miris (spicy onion sambol)",
      "price": {
        "$numberDecimal": "4.00"
      },
      "category": "breakfast",
      "image_url": "https://example.com/food/kiribath.jpg",
      "is_available": true,
      "ingredients": [
        "rice",
        "coconut milk",
        "salt"
      ],
      "dietary_info": [
        "gluten_free",
        "vegetarian"
      ],
      "__v": 0
    }
  ]
}
```


### Create Food Item
**Endpoint:** `PUT /admin/users/approve-bulk`

**Access:** Private/Admin

**Request Body:**
```json
{
  "provider_ids": [
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013",
    "507f1f77bcf86cd799439014"
  ],
  "status": "approved",
  "comments": "Batch approval after document verification"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Bulk approval completed",
  "summary": {
    "total_processed": 3,
    "successful": 2,
    "failed": 1
  },
  "results": [
    {
      "provider_id": "507f1f77bcf86cd799439012",
      "success": true,
      "message": "Provider approved successfully"
    },
    {
      "provider_id": "507f1f77bcf86cd799439013",
      "success": true,
      "message": "Provider approved successfully"
    },
    {
      "provider_id": "507f1f77bcf86cd799439014",
      "success": false,
      "error": "Provider not found or already processed"
    }
  ]
}
```

---

## Food Provider Services

### Food Item Management

#### Get All Food Items

Retrieves all food items for the authenticated food provider.

**Endpoint:** `GET /food-provider/menu/all`

**Access:** Private (Food Provider Role Required)

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `category`: Filter by food category
- `available`: Filter by availability (true/false)
- `search`: Search in name or description
- `sort`: Sort field (name, price, created_at)
- `order`: Sort order (asc/desc)

**Success Response:** `200 OK`
```json
{
  "success": true,
  "pagination": {
    "current_page": 1,
    "total_pages": 2,
    "total_count": 25,
    "limit": 20
  },
  "data": [
    {
      "id": "507f1f77bcf86cd799439020",
      "name": "Curd with Honey",
      "description": "Fresh homemade Sri Lankan curd served with pure honey",
      "price": 5.00,
      "category": "dessert",
      "image_url": "https://cdn.tourvana.com/food/curd_honey.jpg",
      "is_available": true,
      "ingredients": ["milk", "starter culture", "honey"],
      "dietary_info": ["vegetarian", "gluten_free"],
      "preparation_time": 15,
      "calories": 180,
      "created_at": "2023-11-15T10:00:00Z",
      "updated_at": "2023-12-01T09:30:00Z"
    }
  ]
}
```

#### Create Food Item

Creates a new food item for the provider's menu.

**Endpoint:** `POST /food-provider/menu/create`

**Access:** Private (Food Provider Role Required)

**Request Body:**
```json
{
  "name": "Kottu Roti",
  "description": "Traditional Sri Lankan dish made with chopped roti bread, vegetables, and your choice of meat or egg",
  "price": 8.50,
  "category": "main_course",
  "image_url": "https://cdn.tourvana.com/food/kottu_roti.jpg",
  "is_available": true,
  "ingredients": ["roti bread", "cabbage", "carrots", "onions", "egg", "chicken"],
  "dietary_info": ["non_vegetarian"],
  "preparation_time": 20,
  "calories": 450,
  "spice_level": "medium"
}
```

**Field Validation:**
- `name`: Required, unique per provider, 3-100 characters
- `price`: Required, positive number
- `category`: Required, enum values
- `preparation_time`: Minutes (1-180)

**Success Response:** `201 Created`
```json
{
  "success": true,
  "message": "Food item created successfully",
  "data": {
    "id": "507f1f77bcf86cd799439021",
    "name": "Kottu Roti",
    // ... complete food item object
  }
}
```

#### Update Food Item

Updates an existing food item.

**Endpoint:** `PUT /food-provider/menu/update/:itemId`

**Access:** Private (Food Provider Role Required)

**URL Parameters:**
- `itemId`: ID of the food item to update

**Request Body:** (All fields optional)
```json
{
  "price": 9.00,
  "is_available": false,
  "description": "Updated description with seasonal availability note"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Food item updated successfully",
  "data": {
    // Updated food item object
  }
}
```

#### Delete Food Item

Soft deletes a food item from the menu.

**Endpoint:** `DELETE /food-provider/menu/delete/:itemId`

**Access:** Private (Food Provider Role Required)

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Food item deleted successfully"
}
```

### Update Order Status

Update the status and payment details of an order.

* **URL**: `/api/v1/food-provider/orders/update/:id`
* **Method**: `PUT`
* **Access**: Private (Food Provider)

**Request Body**:

```json
{
  "status": "delivered",
  "payment_status": "completed"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Order status updated successfully",
  "data": {
    "order_id": "68ae34f8622c4a6a2e8d2839",
    "tourist_id": "68ae34f5622c4a6a2e8d2824",
    "provider_id": "68b3189aa2cc055ee1689e1c",
    "order_date": "2025-08-26T22:28:08.646Z",
    "total_amount": 35,
    "status": "delivered",
    "delivery_address": "123 Galle Road, Colombo 03",
    "special_instructions": "Extra spicy please",
    "payment_status": "completed",
    "created_at": "2025-08-26T22:28:08.646Z",
    "tourist": {
      "id": "68ae34f5622c4a6a2e8d2824",
      "name": "Tourist Name",
      "email": "tourist@email.com",
      "contact_number": "+1234567890"
    },
    "items": [
      {
        "name": "Rice and Curry",
        "quantity": 2,
        "unit_price": 0,
        "total_price": 0
      },
      {
        "name": "King Coconut Water",
        "quantity": 1,
        "unit_price": 0,
        "total_price": 0
      }
    ]
  }
}
```

---

### Booking as Customer

When you create a booking (tour guide, food package, event, hotel room, or food order), you can send tourist details in the request. The response will also include the tourist details.

**Example Request Body for Booking:**
```json
{
  // ...other booking fields...
  "tourist": {
    "id": "tourist-id",
    "name": "Tourist Name",
    "email": "tourist@email.com",
    "contact_number": "+1234567890"
  }
}
```

**Example Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "booking_id": "booking-id",
  "tourist": {
    "id": "tourist-id",
    "name": "Tourist Name",
    "email": "tourist@email.com",
    "contact_number": "+1234567890"
  }
}
```

---

## Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 204 | No Content | Request successful, no content returned |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict (e.g., duplicate email) |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

---

## Examples

### Authentication Flow Example

```bash
# 1. Register new user
curl -X POST "https://api.tourvana.com/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123!",
    "role": "tourist",
    "contact_number": "+1234567890"
  }'

# 2. Login
curl -X POST "https://api.tourvana.com/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123!"
  }'

# 3. Access protected endpoint
curl -X GET "https://api.tourvana.com/api/v1/auth/me" \
  -H "Authorization: Bearer <jwt-token>"
```

### Food Provider Example

```bash
# Create a food item
curl -X POST "https://api.tourvana.com/api/v1/food-provider/menu/create" \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rice and Curry",
    "description": "Traditional Sri Lankan rice with vegetable curry",
    "price": 12.50,
    "category": "main_course",
    "is_available": true
  }'
```

---

## Support

For API support and questions:
- **Documentation**: [https://docs.tourvana.com](https://docs.tourvana.com)
- **Email**: api-support@tourvana.com
- **GitHub Issues**: [https://github.com/tourvana/api/issues](https://github.com/tourvana/api/issues)

---

---

## Payment Gateway Integration

The Tourvana API integrates with Stripe for secure payment processing across all booking types including food orders, hotel bookings, and event bookings.

### Payment Flow Overview

1. **Create Payment Intent** - Initialize payment with booking details
2. **Process Payment** - Handle payment on frontend using Stripe Elements
3. **Confirm Payment** - Verify payment status and update booking
4. **Handle Webhooks** - Process real-time payment updates from Stripe

### Create Payment Intent

Creates a Stripe Payment Intent for processing payments.

**Endpoint:** `POST /api/v1/payments/create-intent`

**Access:** Private (Authentication Required)

**Request Body:**
```json
{
  "amount": 25.50,
  "currency": "usd",
  "booking_type": "food_order",
  "booking_id": "507f1f77bcf86cd799439020",
  "payment_method_types": ["card"]
}
```

**Field Validation:**
- `amount`: Required, positive number, minimum $0.50
- `currency`: Optional, default "usd", supports: usd, lkr, eur, gbp
- `booking_type`: Required, enum: food_order, event_booking, hotel_booking
- `booking_id`: Required, valid ObjectId of existing booking

**Success Response:** `201 Created`
```json
{
  "success": true,
  "message": "Payment intent created successfully",
  "data": {
    "payment_intent_id": "pi_1234567890",
    "client_secret": "pi_1234567890_secret_abcd",
    "amount": 25.50,
    "currency": "USD",
    "platform_fee": 0.64,
    "net_amount": 24.86,
    "payment_id": "507f1f77bcf86cd799439030"
  }
}
```

### Confirm Payment

Updates payment status after Stripe processing.

**Endpoint:** `PUT /api/v1/payments/confirm/:payment_intent_id`

**Access:** Private (Authentication Required)

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Payment status updated successfully",
  "data": {
    "payment_id": "507f1f77bcf86cd799439030",
    "status": "succeeded",
    "amount": 25.50,
    "currency": "USD"
  }
}
```

### Get Payment History

Retrieves user's payment history with filtering options.

**Endpoint:** `GET /api/v1/payments/history/user`

**Access:** Private (Authentication Required)

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 50)
- `status`: Filter by payment status
- `booking_type`: Filter by booking type
- `start_date`: Start date filter (ISO format)
- `end_date`: End date filter (ISO format)

**Success Response:** `200 OK`
```json
{
  "success": true,
  "pagination": {
    "current_page": 1,
    "total_pages": 3,
    "total_count": 25,
    "limit": 10,
    "has_next": true,
    "has_previous": false
  },
  "data": [
    {
      "_id": "507f1f77bcf86cd799439030",
      "stripe_payment_intent_id": "pi_1234567890",
      "booking_type": "food_order",
      "amount": 25.50,
      "currency": "USD",
      "status": "succeeded",
      "payment_method": "card",
      "payment_method_details": {
        "card": {
          "brand": "visa",
          "last4": "4242",
          "exp_month": 12,
          "exp_year": 2025
        }
      },
      "created_at": "2023-12-01T10:00:00Z"
    }
  ]
}
```

### Process Refund

Processes a refund for a successful payment.

**Endpoint:** `POST /api/v1/payments/refund/:payment_id`

**Access:** Private (Authentication Required)

**Request Body:**
```json
{
  "amount": 25.50,
  "reason": "Customer requested cancellation"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Payment refunded successfully",
  "data": {
    "refund_id": "re_1234567890",
    "amount": 25.50,
    "status": "succeeded",
    "payment_id": "507f1f77bcf86cd799439030"
  }
}
```

### Stripe Webhook

Handles real-time payment updates from Stripe.

**Endpoint:** `POST /api/v1/payments/webhook/stripe`

**Access:** Public (Webhook signature verification)

**Note:** This endpoint is automatically called by Stripe. Configure webhook URL in Stripe Dashboard.

---

## Google Maps & Location Services

The Tourvana API integrates with Google Maps API to provide comprehensive location services including geocoding, place search, directions, and distance calculations.

### Location Services Overview

- **Geocoding** - Convert addresses to coordinates
- **Reverse Geocoding** - Convert coordinates to addresses
- **Places Search** - Find tourist attractions, restaurants, hotels
- **Place Details** - Get detailed information about specific places
- **Distance Matrix** - Calculate distances between multiple points
- **Directions** - Get turn-by-turn navigation
- **Nearby Providers** - Find service providers near a location

### Geocode Address

Converts an address string to geographic coordinates.

**Endpoint:** `POST /api/v1/location/geocode`

**Access:** Public

**Request Body:**
```json
{
  "address": "Galle Face Green, Colombo, Sri Lanka",
  "region": "LK"
}
```

**Success Response:** `200 OK`
```json
{
  "success": true,
  "message": "Address geocoded successfully",
  "data": {
    "results": [
      {
        "formatted_address": "Galle Face Green, Colombo 00300, Sri Lanka",
        "coordinates": {
          "latitude": 6.9271,
          "longitude": 79.8612
        },
        "place_id": "ChIJX8rZkZ1T4joRQOzVXhQqZ0A",
        "types": ["park", "point_of_interest", "establishment"],
        "location_type": "GEOMETRIC_CENTER"
      }
    ],
    "status": "OK"
  }
}
```

### Reverse Geocode

Converts geographic coordinates to human-readable address.

**Endpoint:** `POST /api/v1/location/reverse-geocode`

**Access:** Public

**Request Body:**
```json
{
  "latitude": 6.9271,
  "longitude": 79.8612,
  "result_type": ["street_address", "route"]
}
```

### Search Places

Search for places using text query or location-based search.

**Endpoint:** `POST /api/v1/location/search-places`

**Access:** Public

**Request Body:**
```json
{
  "query": "restaurants in Colombo",
  "location": {
    "latitude": 6.9271,
    "longitude": 79.8612
  },
  "radius": 5000,
  "type": "restaurant"
}
```

### Find Nearby Service Providers

Find service providers near a specific location.

**Endpoint:** `GET /api/v1/location/nearby-providers`

**Access:** Public

**Query Parameters:**
- `latitude`: Latitude coordinate (required)
- `longitude`: Longitude coordinate (required)
- `radius`: Search radius in kilometers (default: 10)
- `service_type`: Filter by provider type
- `limit`: Maximum results (default: 20)

---

**Last Updated**: September 28, 2025  
**API Version**: v1.0.0
```

#### Create Meal Package

Creates a new meal package combining multiple food items.

**Endpoint:** `POST /food-provider/packages/create`

**Access:** Private (Food Provider Role Required)

**Request Body:**
```json
{
  "package_name": "lunch_special",
  "display_name": "Sri Lankan Lunch Special",
  "package_type": "meal_package",
  "description": "A hearty lunch featuring traditional Sri Lankan rice and curry",
  "food_items": [
    {
      "item_id": "507f1f77bcf86cd799439022",
      "quantity": 1,
      "category_in_package": "main"
    },
    {
      "item_id": "507f1f77bcf86cd799439023",
      "quantity": 2,
      "category_in_package": "side"
    }
  ],
  "total_price": 25.00,
  "discounted_price": 20.00,
  "image_url": "https://cdn.tourvana.com/packages/lunch-special.jpg",
  "is_available": true,
  "serving_size": "2-3 people"
}
```

**Success Response:** `201 Created`
```json
{
  "success": true,
  "message": "Meal package created successfully",
  "data": {
    "id": "507f1f77bcf86cd799439041",
    "package_name": "lunch_special",
    // ... complete package object
  }
}
```

---

## Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 204 | No Content | Request successful, no content returned |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict (e.g., duplicate email) |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable |

---

## Examples

### Authentication Flow Example

```bash
# 1. Register new user
curl -X POST "https://api.tourvana.com/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123!",
    "role": "tourist",
    "contact_number": "+1234567890"
  }'

# 2. Login
curl -X POST "https://api.tourvana.com/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123!"
  }'

# 3. Access protected endpoint
curl -X GET "https://api.tourvana.com/api/v1/auth/me" \
  -H "Authorization: Bearer <jwt-token>"
```

### Food Provider Example

```bash
# Create a food item
curl -X POST "https://api.tourvana.com/api/v1/food-provider/menu/create" \
  -H "Authorization: Bearer <jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rice and Curry",
    "description": "Traditional Sri Lankan rice with vegetable curry",
    "price": 12.50,
    "category": "main_course",
    "is_available": true
  }'
```

---

## Support

For API support and questions:
- **Documentation**: [https://docs.tourvana.com](https://docs.tourvana.com)
- **Email**: api-support@tourvana.com
- **GitHub Issues**: [https://github.com/tourvana/api/issues](https://github.com/tourvana/api/issues)

---

**Last Updated**: December 1, 2023  
**API Version**: v1.0.0
