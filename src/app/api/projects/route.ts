import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withTransaction } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const schema = z.object({
  name: z.string().min(2),
  clientId: z.string().uuid(),
  description: z.string().default(''),
  projectType: z.string().default('Web Application'),
  budget: z.number().min(0).default(0),
  startDate: z.string(),
  targetDeadline: z.string(),
  managerId: z.string().uuid().optional(),
  memberIds: z.array(z.string().uuid()).default([]),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
  status: z.enum(['Planning', 'In Progress', 'Review', 'Completed', 'Delivered', 'On Hold', 'Cancelled']).default('Planning'),
});

export async function POST(req: NextRequest) {
  const auth = await requireCapability('projects.manage');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid project payload.' }, { status: 400 });
  }

  const d = parsed.data;
  const createdId = await withTransaction(async (client) => {
    const countRes = await client.query<{ cnt: string }>('SELECT COUNT(*)::text AS cnt FROM sf_projects');
    const ref = `SF-PRJ-${String(Number(countRes.rows[0]?.cnt ?? 0) + 1).padStart(2, '0')}`;
    const res = await client.query<{ id: string }>(
      `INSERT INTO sf_projects (reference, name, client_id, description, project_type, budget, start_date, target_deadline, manager_id, priority, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [ref, d.name, d.clientId, d.description, d.projectType, d.budget, d.startDate, d.targetDeadline, d.managerId ?? auth.user.id, d.priority, d.status]
    );
    const prjId = res.rows[0].id;
    const members = Array.from(new Set([d.managerId ?? auth.user.id, ...d.memberIds]));
    for (const uid of members) {
      await client.query(
        'INSERT INTO sf_project_members (project_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [prjId, uid]
      );
    }
    return prjId;
  });

  await writeAuditLog(auth.user.id, 'Project Created', 'Project', createdId, `Created project ${d.name}.`);
  return NextResponse.json({ id: createdId }, { status: 201 });
}
