# Tourvana API Documentation

This document provides details about all API endpoints available in the Tourvana backend system.

## Table of Contents

1. [Authentication](#authentication)
2. [User Profile](#user-profile)
3. [User Management (Admin)](#user-management-admin)
4. [Food Item Managment(FoodProvider)]
5. [Food Order Managment(FoodProvider)]
4. [Food Package Managment(FoodProvider)]
5. [Food Review Managment(FoodProvider)]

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
    "role": "tourist", // tourist, tour_guide, food_provider, event_manager, hotel_manager
    "contact_number": "+1234567890",
    // Role-specific data based on selected role
    "tour_guide": { /* tour guide specific data */ },
    "food_provider": { /* food provider specific data */ },
    "event_manager": { /* event manager specific data */ },
    "hotel_manager": { /* hotel manager specific data */ },
    "tourist": { /* tourist specific data */ }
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


  ## Food Item Management

### Get All Food Items

* **URL**: `/api/v1/food-provider/menu/all`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **Response**:

```json
{
  "success": true,
  "count": 8,
  "data": [ /* array of food items */ ]
}
```

### Get Food Item by ID

* **URL**: `/api/v1/food-provider/menu/:id`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **Response**: Single food item object.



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

* **URL**: `/api/v1/food-provider/menu/create`
* **Method**: `POST`
* **Access**: Private (Food Provider)
* **Request Body**:

```json
{
  "name": "Curd with Honey",
  "description": "Fresh homemade Sri Lankan curd...",
  "price": 5,
  "category": "dessert",
  "image_url": "https://example.com/food/curd_honey.jpg",
  "is_available": true,
  "ingredients": ["milk", "starter culture", "honey"],
  "dietary_info": ["vegetarian", "gluten_free"]
}
```

* **Response**:

```json
{
  "success": true,
  "message": "Food item created successfully",
  "data": { /* created food item */ }
}
```

### Update Food Item

* **URL**: `/api/v1/food-provider/menu/update/:id`
* **Method**: `PUT`
* **Access**: Private (Food Provider)
* **Request Body** (example):

```json
{
  "price": 300.00,
  "is_available": false
}
```

* **Response**:

```json
{
  "success": true,
  "message": "Food item updated successfully",
  "data": { /* updated food item */ }
}
```

### Delete Food Item

* **URL**: `/api/v1/food-provider/menu/delete/:id`
* **Method**: `DELETE`
* **Access**: Private (Food Provider)
* **Response**:

```json
{
  "success": true,
  "message": "Food item deleted successfully"
}
```

---

## Food Order Management

### Get All Orders

* **URL**: `/api/v1/food-provider/orders/all`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **Response**:

```json
{
  "success": true,
  "count": 1,
  "data": [ /* array of orders */ ]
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

## Food Package Management

### Get All Packages

* **URL**: `/api/v1/food-provider/packages/all`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **Response**: Array of meal packages.

### Get Package by ID

* **URL**: `/api/v1/food-provider/packages/:id`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **Response**: Single meal package object.

### Create Package

* **URL**: `/api/v1/food-provider/packages/create`
* **Method**: `POST`
* **Access**: Private (Food Provider)
* **Request Body** (example):

```json
{
  "provider_id": "68b3189aa2cc055ee1689e1c",
  "package_name": "breakfast",
  "display_name": "Sri Lankan Traditional Breakfast",
  "package_type": "meal_package",
  "food_items": [
    {
      "item_id": "68d842bda57c1021effa8576",
      "quantity": 3,
      "category_in_package": "main"
    }
  ],
  "total_price": 15.00,
  "discounted_price": 12.50,
  "image_url": "https://example.com/packages/sri-lankan-breakfast.jpg",
  "is_available": true
}
```

* **Response**:

```json
{
  "success": true,
  "message": "Meal package created successfully",
  "data": { /* created package */ }
}
```

### Update Package

* **URL**: `/api/v1/food-provider/packages/update/:id`
* **Method**: `PUT`
* **Access**: Private (Food Provider)
* **Request Body** (example):

```json
{
  "total_price": "20.00",
  "discounted_price": 15.50,
  "is_available": "true"
}
```

* **Response**:

```json
{
  "success": true,
  "message": "Meal package updated successfully",
  "data": { /* updated package */ }
}
```

### Delete Package

* **URL**: `/api/v1/food-provider/packages/delete/:id`
* **Method**: `DELETE`
* **Access**: Private (Food Provider)
* **Response**:

```json
{
  "success": true,
  "message": "Meal package deleted successfully"
}
```

### Food Review Management APIs

#### Get All Reviews for a Service

Retrieve all reviews for a specific food service.

* **URL**: `/api/v1/food-provider/reviews/service/:service_id`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **URL Parameters**:

  * `service_id` (string, required) – ID of the food service.

**Response**:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "68ae34f8622c4a6a2e8d283b",
      "tourist_id": "68ae34f5622c4a6a2e8d2824",
      "service_type": "food",
      "service_id": "68b3189aa2cc055ee1689e1c",
      "rating": 4,
      "comment": "Great authentic Sri Lankan food. The rice and curry was delicious and delivery was prompt.",
      "created_at": "2025-08-26T22:28:08.779Z",
      "is_verified": true,
      "images": [],
      "tourist_name": "David Lee",
      "service_title": "Spice Garden Restaurant"
    }
  ]
}
```

---

#### Get Review by ID

Retrieve a single review by its ID.

* **URL**: `/api/v1/food-provider/reviews/:id`
* **Method**: `GET`
* **Access**: Private (Food Provider)
* **URL Parameters**:

  * `id` (string, required) – ID of the review.

**Response**:

```json
{
  "success": true,
  "data": {
    "_id": "68ae34f8622c4a6a2e8d283b",
    "tourist_id": "68ae34f5622c4a6a2e8d2824",
    "service_type": "food",
    "service_id": "68b3189aa2cc055ee1689e1c",
    "rating": 4,
    "comment": "Great authentic Sri Lankan food. The rice and curry was delicious and delivery was prompt.",
    "created_at": "2025-08-26T22:28:08.779Z",
    "is_verified": true,
    "images": [],
    "tourist_name": "David Lee",
    "service_title": "Spice Garden Restaurant"
  }
}
```

