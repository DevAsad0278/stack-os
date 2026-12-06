import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const createClientSchema = z.object({
  name: z.string().min(2),
  company: z.string().min(2),
  contactPerson: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  whatsapp: z.string().optional(),
  country: z.string().default('Pakistan'),
  address: z.string().default(''),
  website: z.string().optional(),
  leadSource: z.string().default('Referral'),
  clientType: z.string().default('Project-Based'),
  ownerId: z.string().uuid().optional(),
  status: z.enum(['Lead', 'Prospect', 'Active', 'Inactive', 'Archived']).default('Lead'),
  leadStage: z.enum(['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost']).default('New Lead'),
  notes: z.string().default(''),
});

export async function POST(req: NextRequest) {
  const auth = await requireCapability('clients.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid client input.' }, { status: 400 });
  }

  const d = parsed.data;
  const rows = await query<{ id: string }>(
    `INSERT INTO sf_clients (name, company, contact_person, email, phone, whatsapp, country, address, website, lead_source, client_type, owner_id, status, lead_stage, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
     RETURNING id`,
    [
      d.name,
      d.company,
      d.contactPerson,
      d.email,
      d.phone,
      d.whatsapp || d.phone,
      d.country,
      d.address,
      d.website || null,
      d.leadSource,
      d.clientType,
      d.ownerId || auth.user.id,
      d.status,
      d.leadStage,
      d.notes,
    ]
  );

  await writeAuditLog(auth.user.id, 'Client Created', 'Client', rows[0].id, `Created client ${d.name}.`);
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
