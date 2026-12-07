import { NextRequest, NextResponse } from 'next/server';
import { generateAuthenticationOptions } from '@simplewebauthn/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { getRpConfig, setChallengeCookie } from '@/lib/auth/webauthn';

const schema = z.object({
  email: z.string().email().optional().or(z.literal('')),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  const email = parsed.success && parsed.data.email ? parsed.data.email.trim() : '';

  const { rpID } = getRpConfig(req);

  if (email) {
    const users = await query<{ id: string; active: boolean }>(
      'SELECT id, active FROM sf_users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email]
    );
    const user = users[0];
    if (!user || !user.active) {
      return NextResponse.json({ error: 'No fingerprint credential registered for this email.' }, { status: 404 });
    }

    const creds = await query<{ credential_id: string }>(
      'SELECT credential_id FROM sf_webauthn_credentials WHERE user_id = $1',
      [user.id]
    );
    if (creds.length === 0) {
      return NextResponse.json(
        { error: 'No fingerprint registered on this account yet. Sign in with password and enable Fingerprint in Settings.' },
        { status: 404 }
      );
    }

    const options = await generateAuthenticationOptions({
      rpID,
      userVerification: 'required',
      allowCredentials: creds.map((c) => ({ id: c.credential_id })),
    });

    await setChallengeCookie({ challenge: options.challenge, userId: user.id });
    return NextResponse.json(options);
  }

  // Discoverable / one-tap passkey login without typing email
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: 'required',
  });

  await setChallengeCookie({ challenge: options.challenge, userId: 'discoverable' });
  return NextResponse.json(options);
}
