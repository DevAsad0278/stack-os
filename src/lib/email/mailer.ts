import nodemailer from 'nodemailer';

function getTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.stackmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be configured to send emails.');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `Stack Fellows OS <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to,
    subject: 'Reset your Stack Fellows OS password',
    text: `You requested a password reset for Stack Fellows OS.\n\nOpen this link within 1 hour to set a new password:\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; color: #20202A; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #EEEEF1; border-radius: 12px;">
        <h2 style="margin: 0 0 12px; color: #70005F;">Stack Fellows OS</h2>
        <p style="font-size: 14px; line-height: 1.5;">You requested a password reset. Click the button below within 1 hour to set a new password:</p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #F20B87; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 10px; font-weight: 600; font-size: 14px;">Reset Password</a>
        </p>
        <p style="font-size: 12px; color: #777783;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

export async function sendNotificationEmail(to: string, subject: string, message: string) {
  if (!isSmtpConfigured()) return false;
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM || `Stack Fellows OS <${process.env.SMTP_USER}>`;
  await transporter.sendMail({
    from,
    to,
    subject,
    text: message,
  });
  return true;
}
