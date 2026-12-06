import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db/pool';
import { requireAuth } from '@/lib/auth/guards';

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = (await req.json()) as { id?: string; all?: boolean };
  if (body.all) {
    await query(
      'UPDATE sf_notifications SET read = TRUE WHERE recipient_id IS NULL OR recipient_id = $1',
      [auth.user.id]
    );
    return NextResponse.json({ ok: true });
  }
  if (body.id) {
    await query(
      'UPDATE sf_notifications SET read = TRUE WHERE id = $1 AND (recipient_id IS NULL OR recipient_id = $2)',
      [body.id, auth.user.id]
    );
  }
  return NextResponse.json({ ok: true });
}
