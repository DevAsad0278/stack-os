import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const createSchema = z.object({
  payee: z.string().min(1),
  category: z.string(),
  description: z.string().default(''),
  date: z.string(),
  amount: z.number().positive(),
  paymentMethod: z.string(),
  recurring: z.boolean().default(false),
  projectId: z.string().uuid().optional().nullable(),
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
  if (!parsed.success) return NextResponse.json({ error: 'Invalid expense payload.' }, { status: 400 });

  const d = parsed.data;
  const ref = `EXP-${Date.now().toString().slice(-6)}`;
  const rows = await query<{ id: string }>(
    `INSERT INTO sf_expenses (reference, payee, category, description, date, amount, payment_method, recurring, project_id, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [ref, d.payee, d.category, d.description, d.date, d.amount, d.paymentMethod, d.recurring, d.projectId || null, auth.user.id]
  );

  await writeAuditLog(auth.user.id, 'Expense Added', 'Expense', rows[0].id, `Recorded ${ref} (${d.payee}).`);
  return NextResponse.json({ id: rows[0].id, reference: ref }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCapability('finance.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid update.' }, { status: 400 });

  await query('UPDATE sf_expenses SET status = $1 WHERE id = $2', [parsed.data.status, parsed.data.id]);
  await writeAuditLog(auth.user.id, 'Expense Updated', 'Expense', parsed.data.id, `Status set to ${parsed.data.status}.`);
  return NextResponse.json({ ok: true });
}
