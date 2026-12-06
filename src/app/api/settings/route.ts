import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const schema = z.object({
  companyName: z.string().min(1).optional(),
  tagline: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  website: z.string().optional(),
  taxId: z.string().optional(),
  defaultCurrency: z.enum(['PKR', 'USD']).optional(),
  defaultTaxRate: z.number().min(0).optional(),
  invoicePrefix: z.string().optional(),
  quotePrefix: z.string().optional(),
  paymentInstructions: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireCapability('settings.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid settings.' }, { status: 400 });

  const d = parsed.data;
  await query(
    `UPDATE sf_company_settings
     SET company_name = COALESCE($1, company_name),
         tagline = COALESCE($2, tagline),
         email = COALESCE($3, email),
         phone = COALESCE($4, phone),
         address = COALESCE($5, address),
         website = COALESCE($6, website),
         tax_id = COALESCE($7, tax_id),
         default_currency = COALESCE($8, default_currency),
         default_tax_rate = COALESCE($9, default_tax_rate),
         invoice_prefix = COALESCE($10, invoice_prefix),
         quote_prefix = COALESCE($11, quote_prefix),
         payment_instructions = COALESCE($12, payment_instructions)
     WHERE id = 'default'`,
    [
      d.companyName ?? null,
      d.tagline ?? null,
      d.email ?? null,
      d.phone ?? null,
      d.address ?? null,
      d.website ?? null,
      d.taxId ?? null,
      d.defaultCurrency ?? null,
      d.defaultTaxRate ?? null,
      d.invoicePrefix ?? null,
      d.quotePrefix ?? null,
      d.paymentInstructions ?? null,
    ]
  );

  await writeAuditLog(auth.user.id, 'Settings Updated', 'Settings', 'default', 'Updated company settings.');
  return NextResponse.json({ ok: true });
}
