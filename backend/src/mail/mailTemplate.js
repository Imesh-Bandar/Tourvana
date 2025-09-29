export function verificationEmailTemplate(verifyUrl, name = 'there') {
  return {
    subject: 'Verify your Tourvana email',
    text: `Hi ${name},\n\nPlease verify your email by clicking the link below:\n${verifyUrl}\n\nIf you did not create an account, please ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Verify your email</h2>
        <p>Hi ${name},</p>
        <p>Please verify your email by clicking the button below:</p>
        <p>
          <a href="${verifyUrl}" style="display:inline-block;background:#111827;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Verify Email</a>
        </p>
        <p>Or open this link in your browser:<br/><a href="${verifyUrl}">${verifyUrl}</a></p>
        <p>If you did not create an account, you can ignore this message.</p>
      </div>
    `
  };
}

export function resetPasswordTemplate(resetUrl, name = 'there') {
  return {
    subject: 'Reset your Tourvana password',
    text: `Hi ${name},\n\nYou requested a password reset. Click the link below to set a new password:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.6">
        <h2>Reset your password</h2>
        <p>Hi ${name},</p>
        <p>Click the button below to set a new password:</p>
        <p>
          <a href="${resetUrl}" style="display:inline-block;background:#111827;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Reset Password</a>
        </p>
        <p>Or open this link in your browser:<br/><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `
  };
}