/**
 * Email sending service using Mailtrap
 * Handles password reset emails and other notifications
 */

import { MailtrapClient } from 'mailtrap';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Mailtrap client
const client = new MailtrapClient({
  endpoint: process.env.MAILTRAP_ENDPOINT,
  token: process.env.MAILTRAP_TOKEN,
});

const sender = {
  email: process.env.FROM_EMAIL || 'noreply@tourvana.com',
  name: process.env.FROM_NAME || 'Tourvana',
};

/**
 * Send password reset email
 * @param {string} email - Recipient email
 * @param {string} resetUrl - Password reset URL with token
 * @param {string} userName - User's name
 */
export const sendPasswordResetEmail = async (email, resetUrl, userName) => {
  try {
    const recipients = [{ email }];

    const emailContent = {
      from: sender,
      to: recipients,
      subject: 'Reset Your Tourvana Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Your Password</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
            .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName || 'there'}!</h2>
              <p>We received a request to reset your password for your Tourvana account.</p>
              <p>Click the button below to reset your password:</p>
              <p style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset My Password</a>
              </p>
              <div class="warning">
                <strong>⚠️ Important:</strong>
                <ul>
                  <li>This link will expire in 1 hour</li>
                  <li>If you didn't request this reset, please ignore this email</li>
                  <li>Your password won't change until you click the link and create a new one</li>
                </ul>
              </div>
              <p>If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all; color: #007bff;">${resetUrl}</p>
            </div>
            <div class="footer">
              <p>This email was sent by Tourvana. If you have questions, contact us at support@tourvana.com</p>
              <p>&copy; ${new Date().getFullYear()} Tourvana. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Hello ${userName || 'there'}!
        
        We received a request to reset your password for your Tourvana account.
        
        Please click the following link to reset your password:
        ${resetUrl}
        
        This link will expire in 1 hour.
        
        If you didn't request this reset, please ignore this email.
        
        Best regards,
        The Tourvana Team
      `,
    };

    const response = await client.send(emailContent);
    console.log('Password reset email sent successfully:', response.message_id);
    return response;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

/**
 * Send password changed confirmation email
 * @param {string} email - Recipient email
 * @param {string} userName - User's name
 */
export const sendPasswordChangedEmail = async (email, userName) => {
  try {
    const recipients = [{ email }];

    const emailContent = {
      from: sender,
      to: recipients,
      subject: 'Your Tourvana Password Has Been Changed',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Changed</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ffc107 0%, #ff8f00 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
            .security-notice { background: #d1ecf1; border: 1px solid #bee5eb; padding: 15px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Changed Successfully</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName || 'there'}!</h2>
              <p>This is a confirmation that your Tourvana account password has been successfully changed.</p>
              <div class="security-notice">
                <strong>🛡️ Security Notice:</strong>
                <p>If you didn't make this change, please contact our support team immediately at support@tourvana.com</p>
              </div>
              <p><strong>When:</strong> ${new Date().toLocaleString()}</p>
              <p>Your account remains secure and you can continue using Tourvana with your new password.</p>
            </div>
            <div class="footer">
              <p>This email was sent by Tourvana. If you have questions, contact us at support@tourvana.com</p>
              <p>&copy; ${new Date().getFullYear()} Tourvana. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Hello ${userName || 'there'}!
        
        This is a confirmation that your Tourvana account password has been successfully changed.
        
        When: ${new Date().toLocaleString()}
        
        If you didn't make this change, please contact our support team immediately at support@tourvana.com
        
        Best regards,
        The Tourvana Team
      `,
    };

    const response = await client.send(emailContent);
    console.log('Password changed confirmation email sent successfully:', response.message_id);
    return response;
  } catch (error) {
    console.error('Error sending password changed email:', error);
    throw new Error('Failed to send password changed confirmation email');
  }
};