import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';

const CHALLENGE_COOKIE = 'sf_webauthn_challenge';

function getSecret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error('AUTH_SECRET is not configured.');
  return s;
}

export function getRpConfig(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000';
  const proto = req.headers.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  const rpID = host.split(':')[0];
  const origin = `${proto}://${host}`;
  return { rpName: 'Stack Fellows OS', rpID, origin };
}

export async function setChallengeCookie(payload: { challenge: string; userId: string }) {
  const data = Buffer.from(
    JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 300 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
  const store = await cookies();
  store.set(CHALLENGE_COOKIE, `${data}.${sig}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 300,
  });
}

export async function consumeChallengeCookie(): Promise<{ challenge: string; userId: string } | null> {
  const store = await cookies();
  const raw = store.get(CHALLENGE_COOKIE)?.value;
  store.delete(CHALLENGE_COOKIE);
  if (!raw) return null;

  try {
    const [data, sig] = raw.split('.');
    if (!data || !sig) return null;
    const expected = crypto.createHmac('sha256', getSecret()).update(data).digest('base64url');
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as {
      challenge: string;
      userId: string;
      exp: number;
    };
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { challenge: parsed.challenge, userId: parsed.userId };
  } catch {
    return null;
  }
}
