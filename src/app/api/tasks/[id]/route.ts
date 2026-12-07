import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';
import { hasCapability } from '@/lib/permissions';

const patchSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  dueDate: z.string().optional(),
  assigneeId: z.string().uuid().optional(),
  status: z.enum(['To Do', 'In Progress', 'In Review', 'Blocked', 'Done']).optional(),
  addSubtask: z.string().min(1).optional(),
  toggleSubtaskId: z.string().uuid().optional(),
  addComment: z.string().min(1).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await query<{ assignee_id: string | null }>(
    'SELECT assignee_id FROM sf_tasks WHERE id = $1 LIMIT 1',
    [id]
  );
  if (!existing[0]) {
    return NextResponse.json({ error: 'Task not found.' }, { status: 404 });
  }

  const canAll = hasCapability(auth.user.role, 'tasks.viewAll');
  const canManage = hasCapability(auth.user.role, 'tasks.createAssign');
  if (!canAll && existing[0].assignee_id !== auth.user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid task update.' }, { status: 400 });
  }

  const d = parsed.data;
  const hasDetailUpdate =
    d.title !== undefined ||
    d.description !== undefined ||
    d.priority !== undefined ||
    d.dueDate !== undefined ||
    d.assigneeId !== undefined;

  if (hasDetailUpdate && !canManage && existing[0].assignee_id !== auth.user.id) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  if (hasDetailUpdate || d.status) {
    await query(
      `UPDATE sf_tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           priority = COALESCE($3, priority),
           due_date = COALESCE($4::date, due_date),
           assignee_id = COALESCE($5::uuid, assignee_id),
           status = COALESCE($6, status),
           updated_at = NOW()
       WHERE id = $7`,
      [
        d.title ?? null,
        d.description ?? null,
        d.priority ?? null,
        d.dueDate ?? null,
        d.assigneeId ?? null,
        d.status ?? null,
        id,
      ]
    );
    await writeAuditLog(auth.user.id, 'Task Updated', 'Task', id, `Updated task ${id}.`);
  }
  if (d.addSubtask) {
    await query('INSERT INTO sf_task_subtasks (task_id, title) VALUES ($1, $2)', [id, d.addSubtask]);
  }
  if (d.toggleSubtaskId) {
    await query('UPDATE sf_task_subtasks SET done = NOT done WHERE id = $1 AND task_id = $2', [
      d.toggleSubtaskId,
      id,
    ]);
  }
  if (d.addComment) {
    await query('INSERT INTO sf_task_comments (task_id, author_id, body) VALUES ($1, $2, $3)', [
      id,
      auth.user.id,
      d.addComment,
    ]);
  }

  return NextResponse.json({ ok: true });
}
