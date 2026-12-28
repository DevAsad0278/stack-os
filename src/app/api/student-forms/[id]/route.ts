import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth } from '@/lib/auth/guards';

const patchSchema = z.object({
  status: z.enum(['New', 'Reviewed', 'Contacted']),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  if (auth.user.role !== 'CEO') {
    return NextResponse.json({ error: 'Forbidden: CEO access required.' }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  }

  const rows = await query<{ id: string }>(
    `UPDATE sf_student_submissions SET status = $1 WHERE id = $2 RETURNING id`,
    [parsed.data.status, id]
  );
  if (!rows[0]) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  if (auth.user.role !== 'CEO') {
    return NextResponse.json({ error: 'Forbidden: CEO access required.' }, { status: 403 });
  }

  const { id } = await context.params;
  await query(`DELETE FROM sf_student_submissions WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
