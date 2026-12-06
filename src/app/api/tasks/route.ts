import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';
import { hasCapability } from '@/lib/permissions';

const schema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  projectId: z.string().uuid().optional().nullable(),
  clientId: z.string().uuid().optional().nullable(),
  assigneeId: z.string().uuid().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
  status: z.enum(['To Do', 'In Progress', 'In Review', 'Blocked', 'Done']).default('To Do'),
  startDate: z.string(),
  dueDate: z.string(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid task input.' }, { status: 400 });
  }

  const d = parsed.data;
  const canAssign = hasCapability(auth.user.role, 'tasks.createAssign');
  const assignee = canAssign && d.assigneeId ? d.assigneeId : auth.user.id;

  const rows = await query<{ id: string }>(
    `INSERT INTO sf_tasks (project_id, client_id, title, description, assignee_id, creator_id, priority, status, start_date, due_date)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [d.projectId || null, d.clientId || null, d.title, d.description, assignee, auth.user.id, d.priority, d.status, d.startDate, d.dueDate]
  );

  await writeAuditLog(auth.user.id, 'Task Created', 'Task', rows[0].id, `Created task "${d.title}".`);
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
