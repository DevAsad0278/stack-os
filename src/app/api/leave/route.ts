import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth, requireCapability, writeAuditLog } from '@/lib/auth/guards';

const createSchema = z.object({
  type: z.enum(['Annual', 'Sick', 'Casual']),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(2),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['Approved', 'Rejected']),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid leave request.' }, { status: 400 });
  }

  const d = parsed.data;
  const rows = await query<{ id: string }>(
    `INSERT INTO sf_leave_requests (user_id, type, start_date, end_date, reason)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [auth.user.id, d.type, d.startDate, d.endDate, d.reason]
  );
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCapability('team.manageHR');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid leave status update.' }, { status: 400 });
  }

  await query('UPDATE sf_leave_requests SET status = $1 WHERE id = $2', [
    parsed.data.status,
    parsed.data.id,
  ]);
  await writeAuditLog(auth.user.id, 'Leave Updated', 'Leave', parsed.data.id, `Leave ${parsed.data.status}.`);
  return NextResponse.json({ ok: true });
}
