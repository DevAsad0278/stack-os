import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withTransaction } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const schema = z.object({
  amount: z.number().positive(),
  date: z.string(),
  method: z.string(),
  reference: z.string().default(''),
  notes: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireCapability('invoices.manage');
  if (auth.error) return auth.error;

  const { id: invoiceId } = await context.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid payment payload.' }, { status: 400 });

  try {
    const result = await withTransaction(async (client) => {
      const invRes = await client.query<{
        id: string;
        number: string;
        client_id: string;
        project_id: string | null;
        discount: string;
        tax_rate: string;
        status: string;
      }>(
        'SELECT id, number, client_id, project_id, discount, tax_rate, status FROM sf_invoices WHERE id = $1 FOR UPDATE',
        [invoiceId]
      );
      const inv = invRes.rows[0];
      if (!inv || inv.status === 'Void' || inv.status === 'Draft') {
        throw new Error('Invoice cannot receive payments in its current state.');
      }

      const itemsRes = await client.query<{ subtotal: string }>(
        'SELECT COALESCE(SUM(quantity * unit_price), 0)::text AS subtotal FROM sf_invoice_items WHERE invoice_id = $1',
        [invoiceId]
      );
      const subtotal = Number(itemsRes.rows[0]?.subtotal ?? 0);
      const discount = Math.min(Number(inv.discount), subtotal);
      const taxable = subtotal - discount;
      const total = Math.round((taxable + taxable * (Number(inv.tax_rate) / 100)) * 100) / 100;

      const paidRes = await client.query<{ paid: string }>(
        "SELECT COALESCE(SUM(amount), 0)::text AS paid FROM sf_payments WHERE invoice_id = $1 AND status = 'Confirmed'",
        [invoiceId]
      );
      const alreadyPaid = Number(paidRes.rows[0]?.paid ?? 0);
      const balanceDue = Math.max(0, Math.round((total - alreadyPaid) * 100) / 100);

      if (parsed.data.amount > balanceDue + 0.01) {
        throw new Error(`Payment exceeds remaining balance due (${balanceDue}).`);
      }

      const receiptNumber = `RCP-${Date.now().toString().slice(-6)}`;
      const payRes = await client.query<{ id: string }>(
        `INSERT INTO sf_payments (invoice_id, client_id, amount, date, method, reference, receipt_number, notes, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
        [
          invoiceId,
          inv.client_id,
          parsed.data.amount,
          parsed.data.date,
          parsed.data.method,
          parsed.data.reference,
          receiptNumber,
          parsed.data.notes ?? null,
          auth.user.id,
        ]
      );

      const newBalance = Math.max(0, balanceDue - parsed.data.amount);
      const nextStatus = newBalance <= 0.01 ? 'Paid' : 'Partially Paid';
      await client.query('UPDATE sf_invoices SET status = $1, updated_at = NOW() WHERE id = $2', [
        nextStatus,
        invoiceId,
      ]);

      return { id: payRes.rows[0].id, receiptNumber, nextStatus, invoiceNumber: inv.number };
    });

    await writeAuditLog(
      auth.user.id,
      'Payment Recorded',
      'Payment',
      result.id,
      `Allocated ${parsed.data.amount} to ${result.invoiceNumber} (${result.receiptNumber}).`
    );

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Payment allocation failed.' },
      { status: 400 }
    );
  }
}
