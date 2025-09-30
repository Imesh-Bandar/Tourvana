// Email templates

// Booking confirmation email template for tourists
export const bookingConfirmationTemplate = ({ touristName, providerName, bookingType, bookingDate, details, bookingId }) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f97316, #ec4899); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .booking-details { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { font-weight: bold; color: #6b7280; }
        .detail-value { color: #111827; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: #f97316; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Booking Confirmation</h1>
        </div>
        <div class="content">
          <h2>Hi ${touristName},</h2>
          <p>Your booking request has been successfully submitted!</p>
          
          <div class="booking-details">
            <h3>Booking Details</h3>
            <div class="detail-row">
              <span class="detail-label">Booking Type:</span>
              <span class="detail-value">${bookingType}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Provider:</span>
              <span class="detail-value">${providerName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Date:</span>
              <span class="detail-value">${bookingDate}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Details:</span>
              <span class="detail-value">${details}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Booking ID:</span>
              <span class="detail-value">${bookingId}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="detail-value"><strong>Pending Approval</strong></span>
            </div>
          </div>
          
          <p>Your booking is currently pending approval from the provider. You will receive a confirmation email once they approve your request.</p>
          
          <center>
            <a href="#" class="button">View Booking Details</a>
          </center>
        </div>
        <div class="footer">
          <p>Thank you for choosing Touvana!</p>
          <p>If you have any questions, please contact us.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// New booking notification email template for providers
export const newBookingNotificationTemplate = ({ providerName, touristName, bookingType, bookingDate, details, bookingId }) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981, #3b82f6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .booking-details { background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #d1fae5; }
        .detail-label { font-weight: bold; color: #065f46; }
        .detail-value { color: #111827; }
        .alert { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin: 20px 0; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 10px 5px; }
        .button-secondary { background: #ef4444; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 New Booking Request</h1>
        </div>
        <div class="content">
          <h2>Hi ${providerName},</h2>
          <p>You have received a new booking request!</p>
          
          <div class="alert">
            <strong>Action Required:</strong> Please review and respond to this booking request.
          </div>
          
          <div class="booking-details">
            <h3>Booking Information</h3>
            <div class="detail-row">
              <span class="detail-label">Customer:</span>
              <span class="detail-value">${touristName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Booking Type:</span>
              <span class="detail-value">${bookingType}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Date:</span>
              <span class="detail-value">${bookingDate}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Details:</span>
              <span class="detail-value">${details}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Booking ID:</span>
              <span class="detail-value">${bookingId}</span>
            </div>
          </div>
          
          <p>Please log in to your dashboard to review the full details and approve or reject this booking.</p>
          
          <center>
            <a href="#" class="button">Approve Booking</a>
            <a href="#" class="button button-secondary">Reject Booking</a>
          </center>
        </div>
        <div class="footer">
          <p>Touvana - Connecting travelers with experiences</p>
          <p>This is an automated notification. Please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Booking approved notification for tourists
export const bookingApprovedTemplate = ({ touristName, providerName, bookingType, bookingDate, details }) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981, #06b6d4); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .success-icon { font-size: 60px; text-align: center; margin: 20px 0; }
        .booking-details { background: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { padding: 10px 0; border-bottom: 1px solid #d1fae5; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Booking Confirmed!</h1>
        </div>
        <div class="content">
          <div class="success-icon">✅</div>
          <h2>Great news, ${touristName}!</h2>
          <p>Your booking with ${providerName} has been approved!</p>
          
          <div class="booking-details">
            <h3>Confirmed Booking Details</h3>
            <div class="detail-row"><strong>Type:</strong> ${bookingType}</div>
            <div class="detail-row"><strong>Provider:</strong> ${providerName}</div>
            <div class="detail-row"><strong>Date:</strong> ${bookingDate}</div>
            <div class="detail-row"><strong>Details:</strong> ${details}</div>
          </div>
          
          <p>You're all set! The provider will contact you if they need any additional information.</p>
          
          <center>
            <a href="#" class="button">View Booking</a>
          </center>
        </div>
        <div class="footer">
          <p>Have an amazing experience!</p>
          <p>- The Touvana Team</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Booking rejected notification for tourists
export const bookingRejectedTemplate = ({ touristName, providerName, bookingType, rejectionReason }) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; }
        .reason-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 4px; margin: 20px 0; }
        .button { display: inline-block; background: #f97316; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Booking Update</h1>
        </div>
        <div class="content">
          <h2>Hi ${touristName},</h2>
          <p>Unfortunately, your booking request with ${providerName} for ${bookingType} could not be confirmed at this time.</p>
          
          ${rejectionReason ? `
            <div class="reason-box">
              <strong>Reason:</strong> ${rejectionReason}
            </div>
          ` : ''}
          
          <p>We understand this is disappointing. We encourage you to:</p>
          <ul>
            <li>Try booking with another provider</li>
            <li>Select different dates</li>
            <li>Contact the provider directly for more information</li>
          </ul>
          
          <center>
            <a href="#" class="button">Find Alternative Providers</a>
          </center>
        </div>
        <div class="footer">
          <p>Need help? Contact our support team.</p>
          <p>- The Touvana Team</p>
        </div>
      </div>
    </body>
    </html>
  `;
};