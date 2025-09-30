// Email sending service
import nodemailer from 'nodemailer';

// Create a transporter (using console logging for now, replace with actual email service)
const createTransporter = () => {
    // For development, log emails to console
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
        port: process.env.EMAIL_PORT || 2525,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

/**
 * Send report email
 * @param {string} to - Recipient email
 * @param {string} reportContent - Report content in plain text
 * @param {Object} reportData - Report data object
 */
export const sendReportEmail = async (to, reportContent, reportData) => {
    try {
        console.log('=================================');
        console.log('SENDING REPORT EMAIL TO:', to);
        console.log('=================================');
        console.log(reportContent);
        console.log('=================================');

        // In production, uncomment this to send actual emails
        /*
        const transporter = createTransporter();
        await transporter.sendMail({
            from: process.env.EMAIL_FROM || 'noreply@tourvana.com',
            to: to,
            subject: 'Tourvana User Statistics Report',
            text: reportContent,
            html: `<pre>${reportContent}</pre>`
        });
        */

        return true;
    } catch (error) {
        console.error('Error sending report email:', error);
        throw error;
    }
};

export default { sendReportEmail };