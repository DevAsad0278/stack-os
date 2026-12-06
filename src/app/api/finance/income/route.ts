import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const createSchema = z.object({
  clientId: z.string().uuid(),
  projectId: z.string().uuid().optional().nullable(),
  dateReceived: z.string(),
  amount: z.number().positive(),
  paymentMethod: z.string(),
  category: z.string(),
  notes: z.string().default(''),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['Draft', 'Confirmed', 'Voided']),
});

export async function POST(req: NextRequest) {
  const auth = await requireCapability('finance.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid income payload.' }, { status: 400 });
  }

  const d = parsed.data;
  const ref = `INC-${Date.now().toString().slice(-6)}`;
  const rows = await query<{ id: string }>(
    `INSERT INTO sf_income_records (reference, client_id, project_id, date_received, amount, payment_method, category, notes, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [ref, d.clientId, d.projectId || null, d.dateReceived, d.amount, d.paymentMethod, d.category, d.notes, auth.user.id]
  );

  await writeAuditLog(auth.user.id, 'Income Recorded', 'Income', rows[0].id, `Recorded ${ref} (${d.amount}).`);
  return NextResponse.json({ id: rows[0].id, reference: ref }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCapability('finance.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid update.' }, { status: 400 });

  await query('UPDATE sf_income_records SET status = $1 WHERE id = $2', [parsed.data.status, parsed.data.id]);
  await writeAuditLog(auth.user.id, 'Income Updated', 'Income', parsed.data.id, `Status set to ${parsed.data.status}.`);
  return NextResponse.json({ ok: true });
}
