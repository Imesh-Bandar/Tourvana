# Payment Gateway API Documentation

## Overview

The Tourvana platform integrates with Stripe for secure payment processing. All bookings and orders require payment through our unified payment system.

## Base URL
```
Production: https://api.tourvana.com/api/v1/payments
Development: http://localhost:8085/api/v1/payments
```

## Authentication

All payment endpoints except webhooks require JWT authentication:
```
Authorization: Bearer <jwt-token>
```

---

## Payment Endpoints

### 1. Create Payment Intent

Create a payment intent for direct payment processing.

**Endpoint:** `POST /create-payment-intent`

**Request Body:**
```json
{
  "amount": 150.00,
  "booking_type": "tour_guide",
  "booking_id": "507f1f77bcf86cd799439011",
  "metadata": {
    "tour_name": "Colombo City Tour",
    "date": "2024-01-15"
  }
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "payment_intent_id": "pi_1234567890abcdef",
    "client_secret": "pi_1234567890abcdef_secret_xyz",
    "payment_id": "507f1f77bcf86cd799439012",
    "amount": 150.00,
    "currency": "USD"
  }
}
```

### 2. Create Checkout Session

Create a Stripe Checkout session for complex payments with multiple items.

**Endpoint:** `POST /create-checkout-session`

**Request Body:**
```json
{
  "items": [
    {
      "name": "Hotel Room - Deluxe Suite",
      "description": "2 nights stay with breakfast",
      "price": 200.00,
      "quantity": 1,
      "images": ["https://example.com/room.jpg"]
    },
    {
      "name": "Airport Transfer",
      "description": "Round trip airport transfer",
      "price": 50.00,
      "quantity": 2
    }
  ],
  "booking_type": "hotel_room",
  "booking_id": "507f1f77bcf86cd799439013"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "session_id": "cs_test_1234567890",
    "checkout_url": "https://checkout.stripe.com/pay/cs_test_1234567890",
    "payment_id": "507f1f77bcf86cd799439014"
  }
}
```

### 3. Confirm Payment

Confirm a payment after client-side processing.

**Endpoint:** `POST /confirm-payment`

**Request Body:**
```json
{
  "payment_intent_id": "pi_1234567890abcdef",
  "payment_method_id": "pm_1234567890abcdef"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "payment_status": "succeeded",
    "payment_id": "507f1f77bcf86cd799439012",
    "booking_type": "tour_guide",
    "booking_id": "507f1f77bcf86cd799439011"
  }
}
```

### 4. Process Refund

Process a full or partial refund for a payment.

**Endpoint:** `POST /refund`

**Request Body:**
```json
{
  "payment_id": "507f1f77bcf86cd799439012",
  "amount": 50.00,
  "reason": "Customer requested cancellation"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Refund processed successfully",
  "data": {
    "refund_id": "re_1234567890abcdef",
    "refunded_amount": 50.00,
    "status": "succeeded",
    "payment_id": "507f1f77bcf86cd799439012"
  }
}
```

### 5. Get Payment History

Retrieve payment history for the authenticated user.

**Endpoint:** `GET /history`

**Query Parameters:**
- `status`: Filter by payment status (pending, succeeded, failed, refunded)
- `booking_type`: Filter by booking type
- `start_date`: Start date for filtering (ISO 8601)
- `end_date`: End date for filtering (ISO 8601)
- `limit`: Maximum number of results (default: 50)

**Example Request:**
```
GET /history?status=succeeded&booking_type=food_order&limit=20
```

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 15,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "amount": 150.00,
      "currency": "USD",
      "status": "succeeded",
      "booking_type": "food_order",
      "booking_id": "507f1f77bcf86cd799439011",
      "payment_method": {
        "type": "card",
        "brand": "visa",
        "last4": "4242"
      },
      "created_at": "2024-01-10T10:30:00Z",
      "completed_at": "2024-01-10T10:30:45Z"
    }
  ]
}
```

### 6. Get Payment Details

Get detailed information about a specific payment.

**Endpoint:** `GET /details/:payment_id`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "user_id": {
      "_id": "507f1f77bcf86cd799439001",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "stripe_payment_intent_id": "pi_1234567890abcdef",
    "amount": 150.00,
    "currency": "USD",
    "status": "succeeded",
    "booking_type": "tour_guide",
    "booking_id": "507f1f77bcf86cd799439011",
    "payment_method": {
      "type": "card",
      "brand": "visa",
      "last4": "4242"
    },
    "processing_fee": 4.35,
    "platform_fee": 7.50,
    "net_amount": 138.15,
    "created_at": "2024-01-10T10:30:00Z",
    "completed_at": "2024-01-10T10:30:45Z"
  }
}
```

### 7. Add Payment Method

Add a new payment method to user's account.

**Endpoint:** `POST /payment-methods/add`

**Request Body:**
```json
{
  "payment_method_id": "pm_1234567890abcdef"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Payment method added successfully",
  "data": {
    "payment_method_id": "pm_1234567890abcdef",
    "brand": "visa",
    "last4": "4242"
  }
}
```

### 8. List Payment Methods

Get all saved payment methods for the user.

**Endpoint:** `GET /payment-methods`

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "pm_1234567890abcdef",
      "type": "card",
      "brand": "visa",
      "last4": "4242",
      "exp_month": 12,
      "exp_year": 2025
    },
    {
      "id": "pm_0987654321fedcba",
      "type": "card",
      "brand": "mastercard",
      "last4": "5555",
      "exp_month": 6,
      "exp_year": 2024
    }
  ]
}
```

### 9. Get Payment Statistics

Get payment statistics for a user (Admin or own statistics).

**Endpoint:** `GET /statistics`

**Query Parameters:**
- `start_date`: Start date for statistics
- `end_date`: End date for statistics
- `user_id`: User ID (admin only)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total_amount": 2500.00,
    "total_payments": 25,
    "average_amount": 100.00,
    "by_type": {
      "tour_guide": {
        "count": 10,
        "total": 1000.00
      },
      "food_order": {
        "count": 8,
        "total": 800.00
      },
      "hotel_room": {
        "count": 5,
        "total": 500.00
      },
      "event": {
        "count": 2,
        "total": 200.00
      }
    }
  }
}
```

### 10. Stripe Webhook

Handle Stripe webhook events (called by Stripe).

**Endpoint:** `POST /webhook`

**Headers:**
```
stripe-signature: t=1234567890,v1=signature_string
```

**Note:** This endpoint is called directly by Stripe and should not be called manually.

---

## Payment Flow

### Standard Payment Flow

1. **Create Payment Intent**: Client creates a payment intent with booking details
2. **Client-side Processing**: Use Stripe.js to process payment on client
3. **Confirm Payment**: Confirm the payment on server after client processing
4. **Update Booking**: Booking status is automatically updated upon successful payment

### Checkout Session Flow

1. **Create Checkout Session**: For complex payments with multiple items
2. **Redirect to Stripe**: User is redirected to Stripe Checkout page
3. **Payment Processing**: Stripe handles the payment
4. **Webhook Notification**: Stripe sends webhook to update payment status
5. **Success/Cancel Redirect**: User is redirected back to success or cancel URL

---

## Error Codes

| Code | Description |
|------|-------------|
| `INVALID_AMOUNT` | Payment amount is invalid or zero |
| `PAYMENT_INTENT_FAILED` | Failed to create payment intent |
| `PAYMENT_NOT_FOUND` | Payment record not found |
| `REFUND_FAILED` | Failed to process refund |
| `UNAUTHORIZED_REFUND` | User not authorized to refund this payment |
| `INVALID_PAYMENT_METHOD` | Invalid payment method provided |
| `STRIPE_ERROR` | Stripe API error occurred |

---

## Testing

### Test Card Numbers

For testing in development:

| Card Number | Scenario |
|-------------|----------|
| 4242 4242 4242 4242 | Successful payment |
| 4000 0000 0000 9995 | Payment declined |
| 4000 0025 0000 3155 | Authentication required |

Use any future expiry date and any 3-digit CVC.

---

## Security Considerations

1. **PCI Compliance**: Never store raw card details
2. **HTTPS Only**: Always use HTTPS in production
3. **Webhook Verification**: Always verify webhook signatures
4. **Rate Limiting**: Payment endpoints are rate-limited
5. **Idempotency**: Use idempotency keys for critical operations

---

## Integration Examples

### JavaScript/React Example

```javascript
// Create payment intent
const response = await fetch('/api/v1/payments/create-payment-intent', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    amount: 150.00,
    booking_type: 'tour_guide',
    booking_id: bookingId
  })
});

const { data } = await response.json();

// Use Stripe.js to confirm payment
const result = await stripe.confirmCardPayment(data.client_secret, {
  payment_method: {
    card: cardElement,
    billing_details: {
      name: 'John Doe',
      email: 'john@example.com'
    }
  }
});

if (result.error) {
  console.error(result.error);
} else {
  // Payment successful
  await confirmPaymentOnServer(result.paymentIntent.id);
}
```

### cURL Example

```bash
# Create payment intent
curl -X POST https://api.tourvana.com/api/v1/payments/create-payment-intent \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 150.00,
    "booking_type": "tour_guide",
    "booking_id": "507f1f77bcf86cd799439011"
  }'
```

---

## Support

For payment-related support:
- Email: payments@tourvana.com
- Documentation: https://docs.tourvana.com/payments
- Stripe Dashboard: https://dashboard.stripe.com