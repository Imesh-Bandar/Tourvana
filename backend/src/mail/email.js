import nodemailer from 'nodemailer';
import { 
  bookingRequestTemplate, 
  bookingConfirmedTemplate, 
  bookingRejectedTemplate, 
  bookingCancelledTemplate,
  orderStatusUpdateTemplate,
  emailVerificationTemplate
} from './templates/booking_request.js';

// Create transporter (using console for development)
const createTransporter = () => {
  // In development, log emails to console
  if (process.env.NODE_ENV === 'development') {
    return nodemailer.createTransporter({
      streamTransport: true,
      newline: 'unix',
      buffer: true
    });
  }

  // In production, use actual email service
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: process.env.SMTP_PORT || 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Send notification email
export const sendNotificationEmail = async ({ to, subject, template, data }) => {
  try {
    const transporter = createTransporter();
    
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

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@touvana.com',
      to,
      subject,
      html: htmlContent
    };

    if (process.env.NODE_ENV === 'development') {
      console.log('📧 Email would be sent:');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Template: ${template}`);
      console.log('Data:', JSON.stringify(data, null, 2));
      return { success: true, messageId: 'dev-' + Date.now() };
    }

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Send welcome email
export const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    await sendEmail({
      to: userEmail,
      subject: 'Welcome to Touvana!',
      template: 'welcome',
      data: {
        name: userName,
        message: `Welcome to Touvana, ${userName}! We're excited to have you join our community.`
      }
    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // Don't throw error for welcome emails
  }
};

// Alias for backward compatibility
export const sendEmail = sendNotificationEmail;

export default {
  sendEmail,
  sendNotificationEmail,
  sendWelcomeEmail
};