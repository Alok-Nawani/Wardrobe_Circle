import nodemailer from 'nodemailer';
import logger from './logger.js';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send an email using Nodemailer.
 * @param {Object} options - { to, subject, html }
 */
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: `"Wardrobe Circle" <${process.env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });
    logger.info(`📧 Email sent to ${to}: ${info.messageId}`);
  } catch (err) {
    logger.error(`Failed to send email to ${to}:`, err);
    // Don't throw — email failure should not break the request
  }
};

// ── Email Templates ────────────────────────────────────────

export const emailVerifyTemplate = (name, verifyUrl) => `
  <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:40px;background:#0f0f0f;color:#f5f5f5;border-radius:12px;">
    <h1 style="color:#c084fc;">Wardrobe Circle</h1>
    <h2>Hi ${name}, verify your email</h2>
    <p>Click the button below to verify your email address. This link expires in 24 hours.</p>
    <a href="${verifyUrl}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#c084fc,#818cf8);color:#fff;text-decoration:none;border-radius:8px;font-weight:600;margin:20px 0;">
      Verify Email
    </a>
    <p style="color:#888;font-size:12px;">If you didn't create an account, you can ignore this email.</p>
  </div>
`;

export const passwordResetTemplate = (name, resetUrl) => `
  <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:40px;background:#0f0f0f;color:#f5f5f5;border-radius:12px;">
    <h1 style="color:#c084fc;">Wardrobe Circle</h1>
    <h2>Hi ${name}, reset your password</h2>
    <p>You requested a password reset. Click below — this link expires in 1 hour.</p>
    <a href="${resetUrl}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#c084fc,#818cf8);color:#fff;text-decoration:none;border-radius:8px;font-weight:600;margin:20px 0;">
      Reset Password
    </a>
    <p style="color:#888;font-size:12px;">If you didn't request this, your account may be at risk. Please contact support.</p>
  </div>
`;

export const rentalStatusTemplate = (name, status, listingTitle, rentalUrl) => `
  <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:40px;background:#0f0f0f;color:#f5f5f5;border-radius:12px;">
    <h1 style="color:#c084fc;">Wardrobe Circle</h1>
    <h2>Rental Update: ${status.toUpperCase()}</h2>
    <p>Hi ${name},</p>
    <p>Your rental for <strong>${listingTitle}</strong> has been updated to <strong>${status}</strong>.</p>
    <a href="${rentalUrl}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#c084fc,#818cf8);color:#fff;text-decoration:none;border-radius:8px;font-weight:600;margin:20px 0;">
      View Rental
    </a>
  </div>
`;
