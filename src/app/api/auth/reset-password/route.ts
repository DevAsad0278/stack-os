import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withTransaction } from '@/lib/db/pool';
import { hashPassword } from '@/lib/auth/session';
import { writeAuditLog } from '@/lib/auth/guards';

const schema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(10, 'Password must be at least 10 characters.'),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid reset payload.' },
      { status: 400 }
    );
  }

  const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
  const nextHash = await hashPassword(parsed.data.newPassword);

  try {
    const userId = await withTransaction(async (client) => {
      const res = await client.query<{ id: string; user_id: string }>(
        `SELECT id, user_id FROM sf_password_reset_tokens
         WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
         LIMIT 1 FOR UPDATE`,
        [tokenHash]
      );
      const row = res.rows[0];
      if (!row) {
        throw new Error('Reset link is invalid or expired.');
      }

      await client.query(
        'UPDATE sf_users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE id = $2',
        [nextHash, row.user_id]
      );
      await client.query('UPDATE sf_password_reset_tokens SET used_at = NOW() WHERE id = $1', [row.id]);
      return row.user_id;
    });

    await writeAuditLog(userId, 'Password Reset', 'Auth', userId, 'Reset password via email token.');
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Password reset failed.' },
      { status: 400 }
    );
  }
}
