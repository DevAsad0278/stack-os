import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthenticationResponse } from '@simplewebauthn/server';
import { query } from '@/lib/db/pool';
import { setSessionCookie } from '@/lib/auth/session';
import { writeAuditLog } from '@/lib/auth/guards';
import { consumeChallengeCookie, getRpConfig } from '@/lib/auth/webauthn';

export async function POST(req: NextRequest) {
  const saved = await consumeChallengeCookie();
  if (!saved) {
    return NextResponse.json({ error: 'Fingerprint session expired. Try again.' }, { status: 400 });
  }

  const body = await req.json();
  const credentialId = body?.id as string | undefined;
  if (!credentialId) {
    return NextResponse.json({ error: 'Invalid credential response.' }, { status: 400 });
  }

  const credRows = await query<{
    id: string;
    user_id: string;
    credential_id: string;
    public_key: string;
    counter: string;
  }>(
    saved.userId === 'discoverable'
      ? 'SELECT id, user_id, credential_id, public_key, counter::text FROM sf_webauthn_credentials WHERE credential_id = $1 LIMIT 1'
      : 'SELECT id, user_id, credential_id, public_key, counter::text FROM sf_webauthn_credentials WHERE credential_id = $1 AND user_id = $2 LIMIT 1',
    saved.userId === 'discoverable' ? [credentialId] : [credentialId, saved.userId]
  );
  const cred = credRows[0];
  if (!cred) {
    return NextResponse.json({ error: 'Credential not recognized.' }, { status: 401 });
  }

  const userRows = await query<{
    id: string;
    name: string;
    email: string;
    role: string;
    department: string;
    job_title: string;
    avatar_initials: string;
    avatar_url: string | null;
    active: boolean;
  }>(
    'SELECT id, name, email, role, department, job_title, avatar_initials, avatar_url, active FROM sf_users WHERE id = $1 LIMIT 1',
    [cred.user_id]
  );
  const user = userRows[0];
  if (!user || !user.active) {
    return NextResponse.json({ error: 'Account inactive.' }, { status: 401 });
  }

  const { rpID, origin } = getRpConfig(req);

  try {
    const verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge: saved.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: cred.credential_id,
        publicKey: new Uint8Array(Buffer.from(cred.public_key, 'base64url')),
        counter: Number(cred.counter),
      },
    });

    if (!verification.verified) {
      return NextResponse.json({ error: 'Fingerprint authentication failed.' }, { status: 401 });
    }

    await query('UPDATE sf_webauthn_credentials SET counter = $1 WHERE id = $2', [
      verification.authenticationInfo.newCounter,
      cred.id,
    ]);

    await setSessionCookie(user.id);
    await writeAuditLog(user.id, 'Biometric Signed In', 'Auth', user.id, `${user.email} signed in with fingerprint.`);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        jobTitle: user.job_title,
        avatarInitials: user.avatar_initials,
        avatarUrl: user.avatar_url ?? undefined,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Biometric verification failed.' },
      { status: 401 }
    );
  }
}
