import { MailtrapClient } from 'mailtrap';

import {
  bookingRequestTemplate,
  bookingConfirmedTemplate,
  bookingRejectedTemplate,
  bookingCancelledTemplate,
  orderStatusUpdateTemplate,
  emailVerificationTemplate
} from './templates/booking_request.js';

const TOKEN = process.env.MAILTRAP_API_TOKEN;
const ENDPOINT = process.env.MAILTRAP_ENDPOINT;

const client = new MailtrapClient({ endpoint: ENDPOINT, token: TOKEN });

const sender = {
  email: "noreply@tourvana.com",
  name: "Tourvana"
};

// Send notification email
export const sendNotificationEmail = async ({ to, subject, template, data }) => {
  try {
    let htmlContent = '';

    switch (template) {
      case 'booking_request':
        htmlContent = bookingRequestTemplate(data);
        break;
      case 'booking_confirmed':
        htmlContent = bookingConfirmedTemplate(data);
        break;
      case 'booking_rejected':
        htmlContent = bookingRejectedTemplate(data);
        break;
      case 'booking_cancelled':
        htmlContent = bookingCancelledTemplate(data);
        break;
      case 'order_status_update':
        htmlContent = orderStatusUpdateTemplate(data);
        break;
      case 'email_verification':
        htmlContent = emailVerificationTemplate(data);
        break;
      default:
        htmlContent = `<p>Notification: ${data.message || 'No message provided'}</p>`;
    }

    // if (process.env.NODE_ENV === 'development') {
    //   console.log('📧 Email would be sent:');
    //   console.log(`To: ${to}`);
    //   console.log(`Subject: ${subject}`);
    //   console.log(`Template: ${template}`);
    //   console.log('Data:', JSON.stringify(data, null, 2));
    //   return { success: true, messageId: 'dev-' + Date.now() };
    // }

    const response = await client.send({
      from: sender,
      to: [{ email: to }],
      subject,
      html: htmlContent
    });

    console.log('Email sent successfully:', response.success);
    return { success: true, messageId: response.message_id };

  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Send welcome email
export const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    await sendNotificationEmail({
      to: userEmail,
      subject: 'Welcome to Tourvana!',
      template: 'welcome',
      data: {
        name: userName,
        message: `Welcome to Tourvana, ${userName}! We're excited to have you join our community.`
      }

    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // Don't throw error for welcome emails
  }
};

export const sendEmail = sendNotificationEmail;

export default {
  sendEmail,
  sendNotificationEmail,
  sendWelcomeEmail
};