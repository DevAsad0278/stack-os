import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';
import { isValidCloudinaryUrl } from '@/lib/cloudinary';

const schema = z.object({
  avatarUrl: z.string().url(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidCloudinaryUrl(parsed.data.avatarUrl)) {
    return NextResponse.json({ error: 'Valid Cloudinary avatar URL is required.' }, { status: 400 });
  }

  await query('UPDATE sf_users SET avatar_url = $1, updated_at = NOW() WHERE id = $2', [
    parsed.data.avatarUrl,
    auth.user.id,
  ]);
  await writeAuditLog(auth.user.id, 'Profile Avatar Updated', 'User', auth.user.id, 'Updated profile avatar.');

  return NextResponse.json({ ok: true, avatarUrl: parsed.data.avatarUrl });
}
