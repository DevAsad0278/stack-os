import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { checkLoginRateLimit } from '@/lib/auth/session';
import { isSmtpConfigured, sendPasswordResetEmail } from '@/lib/email/mailer';

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  if (!checkLoginRateLimit(`reset:${ip}:${email}`, 5, 15 * 60_000)) {
    return NextResponse.json({ error: 'Too many reset requests. Please try again later.' }, { status: 429 });
  }

  try {
    const users = await query<{ id: string; active: boolean }>(
      'SELECT id, active FROM sf_users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email]
    );
    const user = users[0];

    if (user && user.active) {
      const rawToken = crypto.randomBytes(32).toString('base64url');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      await query(
        `INSERT INTO sf_password_reset_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '1 hour')`,
        [user.id, tokenHash]
      );

      if (isSmtpConfigured()) {
        const forwardedHost = req.headers.get('x-forwarded-host') || req.headers.get('host');
        const proto = req.headers.get('x-forwarded-proto') || (forwardedHost?.startsWith('localhost') ? 'http' : 'https');
        const envUrl = process.env.NEXT_PUBLIC_APP_URL;
        const isEnvLocalhost = !envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1');

        const baseUrl =
          forwardedHost && !forwardedHost.includes('localhost')
            ? `${proto}://${forwardedHost}`
            : !isEnvLocalhost
            ? envUrl.replace(/\/$/, '')
            : process.env.NODE_ENV === 'production'
            ? 'https://app.stackfellows.com'
            : 'http://localhost:3000';

        const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
        await sendPasswordResetEmail(email, resetUrl);
      }
    }

    return NextResponse.json({
      ok: true,
      message: 'If an active account matches that email, a password reset link has been sent.',
    });
  } catch (err) {
    console.error('Forgot password error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'Could not send reset email. Verify SMTP configuration.' },
      { status: 500 }
    );
  }
}
