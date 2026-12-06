import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';
import { hashPassword, verifyPassword } from '@/lib/auth/session';

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, 'New password must be at least 10 characters.'),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid input.' },
      { status: 400 }
    );
  }

  const rows = await query<{ password_hash: string }>(
    'SELECT password_hash FROM sf_users WHERE id = $1 LIMIT 1',
    [auth.user.id]
  );
  if (!rows[0] || !(await verifyPassword(parsed.data.currentPassword, rows[0].password_hash))) {
    return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
  }

  const nextHash = await hashPassword(parsed.data.newPassword);
  await query(
    'UPDATE sf_users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE id = $2',
    [nextHash, auth.user.id]
  );
  await writeAuditLog(auth.user.id, 'Password Changed', 'Auth', auth.user.id, 'Updated account password.');

  return NextResponse.json({ ok: true });
}
