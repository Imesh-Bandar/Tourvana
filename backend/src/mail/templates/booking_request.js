export const bookingRequestTemplate = (data) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Booking Request</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f97316, #ea580c); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 20px; }
        .details { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .button { display: inline-block; background: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>New Booking Request</h1>
          <p>You have received a new booking request on Touvana</p>
        </div>
        
        <div class="content">
          <p>Hello ${data.provider_name},</p>
          
          <p>You have received a new booking request from <strong>${data.tourist_name}</strong>.</p>
          
          <div class="details">
            <h3>Booking Details:</h3>
            <p><strong>Booking ID:</strong> ${data.booking_id}</p>
            <p><strong>Service Date:</strong> ${data.service_date}</p>
            <p><strong>Service Time:</strong> ${data.service_time}</p>
            <p><strong>Duration:</strong> ${data.duration}</p>
            <p><strong>Group Size:</strong> ${data.group_size}</p>
            <p><strong>Location:</strong> ${data.location}</p>
            ${data.special_requests ? `<p><strong>Special Requests:</strong> ${data.special_requests}</p>` : ''}
          </div>
          
          <p>Please review this booking request and respond within 24 hours.</p>
          
          <a href="${data.dashboard_url}" class="button">View in Dashboard</a>
        </div>
        
        <div class="footer">
          <p>&copy; 2024 Touvana. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const bookingConfirmedTemplate = (data) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Booking Confirmed</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f0fdf4; padding: 20px; }
        .details { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .success { background: #dcfce7; border: 1px solid #bbf7d0; padding: 12px; border-radius: 6px; margin: 15px 0; }
        .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Booking Confirmed!</h1>
          <p>Your booking has been confirmed</p>
        </div>
        
        <div class="content">
          <p>Hello ${data.tourist_name},</p>
          
          <div class="success">
            <p><strong>Great news!</strong> Your booking with ${data.provider_name} has been confirmed.</p>
          </div>
          
          <div class="details">
            <h3>Confirmed Booking Details:</h3>
            <p><strong>Booking ID:</strong> ${data.booking_id}</p>
            <p><strong>Service Date:</strong> ${data.service_date}</p>
            <p><strong>Service Time:</strong> ${data.service_time}</p>
            <p><strong>Duration:</strong> ${data.duration}</p>
            <p><strong>Location:</strong> ${data.location}</p>
            <p><strong>Final Cost:</strong> $${data.final_cost}</p>
            ${data.provider_response ? `<p><strong>Provider Message:</strong> ${data.provider_response}</p>` : ''}
          </div>
          
          <div class="details">
            <h3>Contact Information:</h3>
            <p><strong>Provider:</strong> ${data.provider_name}</p>
            ${data.contact_number ? `<p><strong>Phone:</strong> ${data.contact_number}</p>` : ''}
          </div>
          
          <p>Please arrive at the specified location on time. If you need to make any changes, contact the provider directly or cancel through your dashboard (up to 24 hours before the service).</p>
        </div>
        
        <div class="footer">
          <p>&copy; 2024 Touvana. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const bookingRejectedTemplate = (data) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Booking Request Update</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #fef2f2; padding: 20px; }
        .details { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .notice { background: #fee2e2; border: 1px solid #fecaca; padding: 12px; border-radius: 6px; margin: 15px 0; }
        .button { display: inline-block; background: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Booking Request Update</h1>
          <p>Update regarding your booking request</p>
        </div>
        
        <div class="content">
          <p>Hello ${data.tourist_name},</p>
          
          <div class="notice">
            <p>Unfortunately, your booking request with ${data.provider_name} is not available for the requested date and time.</p>
          </div>
          
          <div class="details">
            <h3>Original Request:</h3>
            <p><strong>Booking ID:</strong> ${data.booking_id}</p>
            <p><strong>Service Date:</strong> ${data.service_date}</p>
            <p><strong>Service Time:</strong> ${data.service_time}</p>
          </div>
          
          ${data.provider_response ? `
          <div class="details">
            <h3>Provider Message:</h3>
            <p>${data.provider_response}</p>
          </div>
          ` : ''}
          
          <p>Don't worry! There are many other great providers on Touvana. You can browse alternative options or try booking for a different date.</p>
          
          <a href="${process.env.FRONTEND_URL}/providers" class="button">Browse Other Providers</a>
        </div>
        
        <div class="footer">
          <p>&copy; 2024 Touvana. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const bookingCancelledTemplate = (data) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Booking Cancelled</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #6b7280, #4b5563); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 20px; }
        .details { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .notice { background: #f3f4f6; border: 1px solid #d1d5db; padding: 12px; border-radius: 6px; margin: 15px 0; }
        .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Booking Cancelled</h1>
          <p>A booking has been cancelled</p>
        </div>
        
        <div class="content">
          <p>Hello ${data.recipient_name},</p>
          
          <div class="notice">
            <p>The booking scheduled for ${data.service_date} at ${data.service_time} has been cancelled by ${data.cancelled_by}.</p>
          </div>
          
          <div class="details">
            <h3>Booking Details:</h3>
            <p><strong>Booking ID:</strong> ${data.booking_id}</p>
            <p><strong>Service Date:</strong> ${data.service_date}</p>
            <p><strong>Service Time:</strong> ${data.service_time}</p>
            ${data.cancellation_reason ? `<p><strong>Reason:</strong> ${data.cancellation_reason}</p>` : ''}
          </div>
          
          <p>If you have any questions about this cancellation, please contact our support team.</p>
        </div>
        
        <div class="footer">
          <p>&copy; 2024 Touvana. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export const orderStatusUpdateTemplate = (data) => {
  const statusColors = {
    confirmed: '#10b981',
    preparing: '#f59e0b',
    ready: '#3b82f6',
    delivering: '#8b5cf6',
    delivered: '#10b981',
    cancelled: '#ef4444'
  };
  
  const statusEmojis = {
    confirmed: '✅',
    preparing: '👨‍🍳',
    ready: '🍽️',
    delivering: '🚚',
    delivered: '✅',
    cancelled: '❌'
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Order Status Update</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, ${statusColors[data.status] || '#f97316'}, ${statusColors[data.status] || '#ea580c'}); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 20px; }
        .details { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .status-badge { background: ${statusColors[data.status] || '#f97316'}; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; }
        .items-list { background: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .item { padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
        .item:last-child { border-bottom: none; }
        .footer { background: #374151; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${statusEmojis[data.status] || '📦'} Order Update</h1>
          <p>Your order status has been updated</p>
        </div>
        
        <div class="content">
          <p>Hello ${data.customer_name},</p>
          
          <div class="details">
            <h3>Order Status Update:</h3>
            <p><span class="status-badge">${data.status.toUpperCase()}</span></p>
            <p><strong>Order ID:</strong> #${data.order_id}</p>
            <p><strong>Provider:</strong> ${data.provider_name}</p>
            <p><strong>Status:</strong> ${data.status_message}</p>
          </div>
          
          <div class="items-list">
            <h3>Order Items:</h3>
            ${data.items.map(item => `
              <div class="item">
                <strong>${item.name}</strong> - Qty: ${item.quantity} - $${item.price.toFixed(2)} each
              </div>
            `).join('')}
            <div style="margin-top: 15px; padding-top: 15px; border-top: 2px solid #e2e8f0; font-weight: bold;">
              <strong>Total: $${data.order_total.toFixed(2)}</strong>
            </div>
          </div>
          
          ${data.status === 'delivered' ? '<p>Thank you for choosing Touvana! We hope you enjoyed your meal. Please consider leaving a review for the provider.</p>' : ''}
          ${data.status === 'cancelled' ? '<p>We apologize for any inconvenience. If you have any questions, please contact our support team.</p>' : ''}
        </div>
        
        <div class="footer">
          <p>&copy; 2024 Touvana. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};