import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query, withTransaction } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const createSchema = z.object({
  clientId: z.string().uuid(),
  projectId: z.string().uuid().optional().nullable(),
  issueDate: z.string(),
  dueDate: z.string(),
  discount: z.number().min(0).default(0),
  taxRate: z.number().min(0).default(0),
  terms: z.string().default(''),
  status: z.enum(['Draft', 'Issued', 'Partially Paid', 'Paid', 'Overdue', 'Void']).default('Issued'),
  items: z.array(z.object({ description: z.string().min(1), quantity: z.number().positive(), unitPrice: z.number().min(0) })).min(1),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['Draft', 'Issued', 'Partially Paid', 'Paid', 'Overdue', 'Void']),
});

export async function POST(req: NextRequest) {
  const auth = await requireCapability('invoices.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid invoice payload.' }, { status: 400 });

  const d = parsed.data;
  const num = `INV-${Date.now().toString().slice(-6)}`;
  const id = await withTransaction(async (client) => {
    const res = await client.query<{ id: string }>(
      `INSERT INTO sf_invoices (number, client_id, project_id, issue_date, due_date, discount, tax_rate, terms, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [num, d.clientId, d.projectId || null, d.issueDate, d.dueDate, d.discount, d.taxRate, d.terms, d.status]
    );
    const invId = res.rows[0].id;
    for (const item of d.items) {
      await client.query(
        'INSERT INTO sf_invoice_items (invoice_id, description, quantity, unit_price) VALUES ($1,$2,$3,$4)',
        [invId, item.description, item.quantity, item.unitPrice]
      );
    }
    return invId;
  });

  await writeAuditLog(auth.user.id, 'Invoice Created', 'Invoice', id, `Created invoice ${num}.`);
  return NextResponse.json({ id, number: num }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCapability('invoices.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid status update.' }, { status: 400 });

  await query('UPDATE sf_invoices SET status = $1, updated_at = NOW() WHERE id = $2', [
    parsed.data.status,
    parsed.data.id,
  ]);
  await writeAuditLog(auth.user.id, 'Invoice Updated', 'Invoice', parsed.data.id, `Status set to ${parsed.data.status}.`);
  return NextResponse.json({ ok: true });
}
