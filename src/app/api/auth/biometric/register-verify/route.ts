import { NextRequest, NextResponse } from 'next/server';
import { verifyRegistrationResponse } from '@simplewebauthn/server';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';
import { consumeChallengeCookie, getRpConfig } from '@/lib/auth/webauthn';

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const saved = await consumeChallengeCookie();
  if (!saved || saved.userId !== auth.user.id) {
    return NextResponse.json({ error: 'Biometric challenge expired. Try again.' }, { status: 400 });
  }

  const body = await req.json();
  const { rpID, origin } = getRpConfig(req);

  try {
    const verification = await verifyRegistrationResponse({
      response: body,
      expectedChallenge: saved.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    });

    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json({ error: 'Fingerprint verification failed.' }, { status: 400 });
    }

    const { credential } = verification.registrationInfo;
    const publicKeyB64 = Buffer.from(credential.publicKey).toString('base64url');

    await query(
      `INSERT INTO sf_webauthn_credentials (user_id, credential_id, public_key, counter, transports)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (credential_id) DO NOTHING`,
      [auth.user.id, credential.id, publicKeyB64, credential.counter, credential.transports ?? []]
    );

    await writeAuditLog(
      auth.user.id,
      'Biometric Registered',
      'Auth',
      auth.user.id,
      'Registered device fingerprint/passkey.'
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Registration verification failed.' },
      { status: 400 }
    );
  }
}
