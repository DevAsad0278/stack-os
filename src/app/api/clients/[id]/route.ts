import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const patchSchema = z.object({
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
  if (d.status || d.leadStage || d.notes !== undefined) {
    await query(
      `UPDATE sf_clients
       SET status = COALESCE($1, status),
           lead_stage = COALESCE($2, lead_stage),
           notes = COALESCE($3, notes),
           last_activity_at = CURRENT_DATE,
           updated_at = NOW()
       WHERE id = $4`,
      [d.status ?? null, d.leadStage ?? null, d.notes ?? null, id]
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
