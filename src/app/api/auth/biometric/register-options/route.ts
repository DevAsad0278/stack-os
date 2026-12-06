import { NextRequest, NextResponse } from 'next/server';
import { generateRegistrationOptions } from '@simplewebauthn/server';
import { query } from '@/lib/db/pool';
import { requireAuth } from '@/lib/auth/guards';
import { getRpConfig, setChallengeCookie } from '@/lib/auth/webauthn';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { rpName, rpID } = getRpConfig(req);
  const existing = await query<{ credential_id: string }>(
    'SELECT credential_id FROM sf_webauthn_credentials WHERE user_id = $1',
    [auth.user.id]
  );

  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: auth.user.email,
    userDisplayName: auth.user.name,
    attestationType: 'none',
    excludeCredentials: existing.map((c) => ({ id: c.credential_id })),
    authenticatorSelection: {
      authenticatorAttachment: 'platform',
      userVerification: 'required',
      residentKey: 'preferred',
    },
  });

  await setChallengeCookie({ challenge: options.challenge, userId: auth.user.id });
  return NextResponse.json(options);
}
