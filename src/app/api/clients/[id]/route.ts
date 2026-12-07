import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  company: z.string().min(1).optional(),
  contactPerson: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  country: z.string().optional(),
  address: z.string().optional(),
  website: z.string().nullable().optional(),
  leadSource: z.enum(['Referral', 'LinkedIn', 'Website', 'Upwork', 'Outbound', 'Event']).optional(),
  clientType: z.enum(['Retainer', 'Project-Based', 'Enterprise', 'Startup']).optional(),
  status: z.enum(['Lead', 'Prospect', 'Active', 'Inactive', 'Archived']).optional(),
  leadStage: z.enum(['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost']).optional(),
  notes: z.string().optional(),
  activity: z
    .object({
      type: z.enum(['Call', 'Meeting', 'Email', 'Note', 'Status Change']),
      summary: z.string().min(1),
    })
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireCapability('clients.manage');
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
  }

  const d = parsed.data;
  const hasFieldUpdate =
    d.name !== undefined ||
    d.company !== undefined ||
    d.contactPerson !== undefined ||
    d.email !== undefined ||
    d.phone !== undefined ||
    d.whatsapp !== undefined ||
    d.country !== undefined ||
    d.address !== undefined ||
    d.website !== undefined ||
    d.leadSource !== undefined ||
    d.clientType !== undefined ||
    d.status !== undefined ||
    d.leadStage !== undefined ||
    d.notes !== undefined;

  if (hasFieldUpdate) {
    await query(
      `UPDATE sf_clients
       SET name = COALESCE($1, name),
           company = COALESCE($2, company),
           contact_person = COALESCE($3, contact_person),
           email = COALESCE($4, email),
           phone = COALESCE($5, phone),
           whatsapp = COALESCE($6, whatsapp),
           country = COALESCE($7, country),
           address = COALESCE($8, address),
           website = CASE WHEN $9::boolean THEN $10 ELSE website END,
           lead_source = COALESCE($11, lead_source),
           client_type = COALESCE($12, client_type),
           status = COALESCE($13, status),
           lead_stage = COALESCE($14, lead_stage),
           notes = COALESCE($15, notes),
           last_activity_at = CURRENT_DATE,
           updated_at = NOW()
       WHERE id = $16`,
      [
        d.name ?? null,
        d.company ?? null,
        d.contactPerson ?? null,
        d.email ?? null,
        d.phone ?? null,
        d.whatsapp ?? null,
        d.country ?? null,
        d.address ?? null,
        d.website !== undefined,
        d.website ? d.website.trim() || null : null,
        d.leadSource ?? null,
        d.clientType ?? null,
        d.status ?? null,
        d.leadStage ?? null,
        d.notes ?? null,
        id,
      ]
    );
    await writeAuditLog(auth.user.id, 'Client Updated', 'Client', id, `Updated client ${id}.`);
  }

  if (d.activity) {
    await query(
      `INSERT INTO sf_client_activities (client_id, actor_id, type, summary) VALUES ($1, $2, $3, $4)`,
      [id, auth.user.id, d.activity.type, d.activity.summary]
    );
  }

  return NextResponse.json({ ok: true });
}
