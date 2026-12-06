import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query, withTransaction } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const createSchema = z.object({
  clientId: z.string().uuid(),
  projectId: z.string().uuid().optional().nullable(),
  issueDate: z.string(),
  validUntil: z.string(),
  discount: z.number().min(0).default(0),
  taxRate: z.number().min(0).default(0),
  terms: z.string().default(''),
  status: z.enum(['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired']).default('Draft'),
  items: z.array(z.object({ description: z.string().min(1), quantity: z.number().positive(), unitPrice: z.number().min(0) })).min(1),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired']),
});

export async function POST(req: NextRequest) {
  const auth = await requireCapability('invoices.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid quotation payload.' }, { status: 400 });

  const d = parsed.data;
  const num = `QT-${Date.now().toString().slice(-6)}`;
  const id = await withTransaction(async (client) => {
    const res = await client.query<{ id: string }>(
      `INSERT INTO sf_quotations (number, client_id, project_id, issue_date, valid_until, discount, tax_rate, terms, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [num, d.clientId, d.projectId || null, d.issueDate, d.validUntil, d.discount, d.taxRate, d.terms, d.status]
    );
    const qtId = res.rows[0].id;
    for (const item of d.items) {
      await client.query(
        'INSERT INTO sf_quotation_items (quotation_id, description, quantity, unit_price) VALUES ($1,$2,$3,$4)',
        [qtId, item.description, item.quantity, item.unitPrice]
      );
    }
    return qtId;
  });

  await writeAuditLog(auth.user.id, 'Quotation Created', 'Quotation', id, `Created quotation ${num}.`);
  return NextResponse.json({ id, number: num }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireCapability('invoices.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid update.' }, { status: 400 });

  await query('UPDATE sf_quotations SET status = $1 WHERE id = $2', [parsed.data.status, parsed.data.id]);
  return NextResponse.json({ ok: true });
}
