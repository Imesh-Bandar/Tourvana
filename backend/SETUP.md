# Tourvana Backend Setup Guide

## Payment Gateway & Google Maps Integration

This guide covers the setup and configuration of the newly integrated Payment Gateway (Stripe) and Google Maps API functionality in the Tourvana backend.

## Prerequisites

1. Node.js (v16 or higher)
2. MongoDB (v4.4 or higher)
3. Stripe Account (for payment processing)
4. Google Cloud Platform Account (for Maps API)

## Environment Configuration

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Configure the following environment variables in your `.env` file:

### Stripe Configuration
```env
# Get these from your Stripe Dashboard (https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here

# Webhook secret for Stripe webhooks (configure in Stripe Dashboard)
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### Google Maps Configuration
```env
# Get this from Google Cloud Console (https://console.cloud.google.com/)
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

## Stripe Setup

### 1. Create Stripe Account
- Sign up at [https://stripe.com](https://stripe.com)
- Complete account verification
- Switch to test mode for development

### 2. Get API Keys
- Go to Developers > API keys in Stripe Dashboard
- Copy the "Publishable key" and "Secret key"
- Add them to your `.env` file

### 3. Configure Webhooks
- Go to Developers > Webhooks in Stripe Dashboard
- Click "Add endpoint"
- Set endpoint URL: `https://yourdomain.com/api/v1/payments/webhook/stripe`
- Select events to send:
  - `payment_intent.succeeded`
  - `payment_intent.payment_failed`
  - `payment_intent.canceled`
- Copy the webhook signing secret to your `.env` file

## Google Maps Setup

### 1. Create Google Cloud Project
- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Create a new project or select existing one
- Enable billing for the project

### 2. Enable APIs
Enable the following APIs in the Google Cloud Console:
- Maps JavaScript API
- Geocoding API
- Places API
- Distance Matrix API
- Directions API

### 3. Create API Key
- Go to APIs & Services > Credentials
- Click "Create Credentials" > "API Key"
- Copy the API key to your `.env` file
- Restrict the API key (recommended):
  - Set application restrictions (HTTP referrers for frontend, IP addresses for backend)
  - Set API restrictions to only the APIs you enabled

### 4. Set Up Billing
- Configure billing account in Google Cloud Console
- Set up billing alerts to monitor usage

## Database Schema Updates

The integration adds new collections and updates existing ones:

### New Collections
- `payments` - Stores payment transactions and Stripe data
- `service_areas` - Defines service provider coverage areas

### Updated Collections
- `users` - Added location fields and service area references
- `food_orders` - Added payment integration and delivery location
- `bookings` (EventBooking) - Added payment integration and location data
- `room_bookings` - Added payment integration and guest details

## Installation & Running

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. The server will start on `http://localhost:8085`

## API Endpoints

### Payment Gateway Endpoints
- `POST /api/v1/payments/create-intent` - Create payment intent
- `PUT /api/v1/payments/confirm/:payment_intent_id` - Confirm payment
- `GET /api/v1/payments/history/user` - Get payment history
- `POST /api/v1/payments/refund/:payment_id` - Process refund
- `POST /api/v1/payments/webhook/stripe` - Stripe webhook handler

### Location Services Endpoints
- `POST /api/v1/location/geocode` - Convert address to coordinates
- `POST /api/v1/location/reverse-geocode` - Convert coordinates to address
- `POST /api/v1/location/search-places` - Search for places
- `GET /api/v1/location/place-details/:place_id` - Get place details
- `POST /api/v1/location/distance-matrix` - Calculate distances
- `POST /api/v1/location/directions` - Get directions
- `PUT /api/v1/location/user-location` - Update user location
- `GET /api/v1/location/nearby-providers` - Find nearby service providers

## Testing

### Payment Testing
Use Stripe's test card numbers:
- Successful payment: `4242424242424242`
- Declined payment: `4000000000000002`
- Requires authentication: `4000002500003155`

### Location Testing
Test with Sri Lankan locations:
- Colombo: `6.9271, 79.8612`
- Kandy: `7.2906, 80.6337`
- Galle: `6.0535, 80.2210`

## Security Considerations

1. **API Keys**: Never commit API keys to version control
2. **Webhook Verification**: Always verify Stripe webhook signatures
3. **Input Validation**: Validate all location and payment inputs
4. **Rate Limiting**: Implement rate limiting for location endpoints
5. **CORS**: Configure CORS properly for production

## Monitoring & Logging

1. **Payment Monitoring**: Monitor Stripe dashboard for payment issues
2. **API Usage**: Monitor Google Maps API usage in Google Cloud Console
3. **Error Logging**: Check application logs for integration errors
4. **Performance**: Monitor API response times and database queries

## Troubleshooting

### Common Stripe Issues
- **Invalid API Key**: Check if keys are correct and for right environment
- **Webhook Failures**: Verify webhook URL is accessible and signature verification works
- **Payment Failures**: Check Stripe logs in dashboard

### Common Google Maps Issues
- **API Key Issues**: Verify API key has correct permissions and restrictions
- **Quota Exceeded**: Check API usage in Google Cloud Console
- **Location Not Found**: Verify coordinates are valid and within supported regions

### Database Issues
- **Connection Errors**: Check MongoDB connection string
- **Schema Validation**: Ensure new fields match schema definitions
- **Migration**: Run database migrations if schema changes are significant

## Production Deployment

1. **Environment**: Switch to production Stripe keys and live mode
2. **Webhooks**: Update webhook URLs to production endpoints
3. **API Keys**: Use production Google Maps API keys with proper restrictions
4. **SSL**: Ensure HTTPS is enabled for webhook endpoints
5. **Monitoring**: Set up proper logging and monitoring
6. **Backup**: Implement database backup strategy

## Support

For technical support:
- Check the API documentation in `src/docs/Api.md`
- Review Stripe documentation: [https://stripe.com/docs](https://stripe.com/docs)
- Review Google Maps documentation: [https://developers.google.com/maps](https://developers.google.com/maps)
- Contact development team for integration-specific issues