import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const patchSchema = z.object({
  status: z.enum(['Planning', 'In Progress', 'Review', 'Completed', 'Delivered', 'On Hold', 'Cancelled']).optional(),
  handoverNotes: z.string().optional(),
  milestone: z
    .object({
      title: z.string().min(1),
      description: z.string().default(''),
      dueDate: z.string(),
    })
    .optional(),
  milestoneUpdate: z
    .object({
      milestoneId: z.string().uuid(),
      status: z.enum(['Pending', 'In Progress', 'Completed']),
    })
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireCapability('projects.manage');
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid project update.' }, { status: 400 });
  }

  const d = parsed.data;
  if (d.status || d.handoverNotes !== undefined) {
    await query(
      `UPDATE sf_projects
       SET status = COALESCE($1, status),
           handover_notes = COALESCE($2, handover_notes),
           delivery_date = CASE WHEN $1 = 'Delivered' THEN CURRENT_DATE ELSE delivery_date END,
           updated_at = NOW()
       WHERE id = $3`,
      [d.status ?? null, d.handoverNotes ?? null, id]
    );
    await writeAuditLog(auth.user.id, 'Project Updated', 'Project', id, `Updated project ${id}.`);
  }

  if (d.milestone) {
    await query(
      `INSERT INTO sf_milestones (project_id, title, description, due_date, owner_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, d.milestone.title, d.milestone.description, d.milestone.dueDate, auth.user.id]
    );
  }

  if (d.milestoneUpdate) {
    await query(
      `UPDATE sf_milestones
       SET status = $1,
           completion_date = CASE WHEN $1 = 'Completed' THEN CURRENT_DATE ELSE NULL END
       WHERE id = $2 AND project_id = $3`,
      [d.milestoneUpdate.status, d.milestoneUpdate.milestoneId, id]
    );
  }

  return NextResponse.json({ ok: true });
}
