import { NextResponse } from 'next/server';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const rows = await query<{ id: string; device_name: string; created_at: string }>(
    `SELECT id, device_name, created_at::text
     FROM sf_webauthn_credentials
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [auth.user.id]
  );

  return NextResponse.json({
    enabled: rows.length > 0,
    count: rows.length,
    credentials: rows.map((r) => ({
      id: r.id,
      deviceName: r.device_name,
      createdAt: r.created_at,
    })),
  });
}

export async function DELETE() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  await query('DELETE FROM sf_webauthn_credentials WHERE user_id = $1', [auth.user.id]);
  await writeAuditLog(
    auth.user.id,
    'Biometric Disabled',
    'Auth',
    auth.user.id,
    'Disabled fingerprint/passkey login.'
  );

  return NextResponse.json({ ok: true, enabled: false, count: 0 });
}
