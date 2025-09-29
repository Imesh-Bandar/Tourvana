import transporter from './mailtrap.config.js';

export async function sendEmail({ to, subject, html, text, from }) {
  const mailFrom = from || process.env.MAIL_FROM || 'no-reply@tourvana.local';
  const info = await transporter.sendMail({ from: mailFrom, to, subject, html, text });
  // In stream mode, the message will be in info.message
  return info;
}

export default sendEmail;