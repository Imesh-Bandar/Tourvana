import { mailtrapClient, sender } from "./mailtrap.config.js";
import {
  VERIFICATION_EMAIL_TEMPLATE,
  PASSWORD_RESET_REQUEST_TEMPLATE,
  PASSWORD_RESET_SUCCESS_TEMPLATE,
  WELCOME_EMAIL_TEMPLATE,
} from "./mailTemplate.js";

/**
 * Send verification email to user
 * @param {string} email - User's email address
 * @param {string} name - User's name
 * @param {string} verificationToken - Email verification token
 */
export const sendVerificationEmail = async (email, name, verificationToken) => {
  const recipient = [{ email }];
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Verify your email - Tourvana",
      html: VERIFICATION_EMAIL_TEMPLATE.replace("{name}", name).replace(
        /{verificationUrl}/g,
        verificationUrl
      ),
      category: "Email Verification",
    });

    console.log("Verification email sent successfully", response);
    return { success: true, messageId: response.message_id };
  } catch (error) {
    console.error("Error sending verification email:", error);
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
};

/**
 * Send password reset email to user
 * @param {string} email - User's email address
 * @param {string} name - User's name
 * @param {string} resetToken - Password reset token
 */
export const sendPasswordResetEmail = async (email, name, resetToken) => {
  const recipient = [{ email }];
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Reset your password - Tourvana",
      html: PASSWORD_RESET_REQUEST_TEMPLATE.replace("{name}", name).replace(
        /{resetUrl}/g,
        resetUrl
      ),
      category: "Password Reset",
    });

    console.log("Password reset email sent successfully", response);
    return { success: true, messageId: response.message_id };
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }
};

/**
 * Send password reset success email to user
 * @param {string} email - User's email address
 * @param {string} name - User's name
 */
export const sendPasswordResetSuccessEmail = async (email, name) => {
  const recipient = [{ email }];

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Password reset successful - Tourvana",
      html: PASSWORD_RESET_SUCCESS_TEMPLATE.replace("{name}", name),
      category: "Password Reset Success",
    });

    console.log("Password reset success email sent successfully", response);
    return { success: true, messageId: response.message_id };
  } catch (error) {
    console.error("Error sending password reset success email:", error);
    throw new Error(`Failed to send password reset success email: ${error.message}`);
  }
};

/**
 * Send welcome email to user after successful registration
 * @param {string} email - User's email address
 * @param {string} name - User's name
 * @param {string} role - User's role
 */
export const sendWelcomeEmail = async (email, name, role) => {
  const recipient = [{ email }];
  const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;

  // Convert role to display format
  const roleDisplayName = role
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  try {
    const response = await mailtrapClient.send({
      from: sender,
      to: recipient,
      subject: "Welcome to Tourvana!",
      html: WELCOME_EMAIL_TEMPLATE
        .replace("{name}", name)
        .replace("{role}", roleDisplayName)
        .replace("{dashboardUrl}", dashboardUrl),
      category: "Welcome",
    });

    console.log("Welcome email sent successfully", response);
    return { success: true, messageId: response.message_id };
  } catch (error) {
    console.error("Error sending welcome email:", error);
    throw new Error(`Failed to send welcome email: ${error.message}`);
  }
};