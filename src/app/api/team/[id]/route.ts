import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';

const patchSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().nullable().optional(),
  jobTitle: z.string().min(2).optional(),
  department: z.enum(['Development', 'Design', 'Marketing', 'Management', 'Finance']).optional(),
  role: z.enum(['CEO', 'Project Manager', 'Team Member', 'Finance Manager']).optional(),
  employmentStatus: z.enum(['Active', 'On Leave', 'Inactive', 'Internship']).optional(),
  joinDate: z.string().optional(),
  monthlySalaryPkr: z.number().min(0).optional(),
  leaveBalanceDays: z.number().int().min(0).optional(),
  attendanceRate: z.number().min(0).max(100).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireCapability('team.manageHR');
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid team member update.' },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const initials = d.name
    ? d.name
        .trim()
        .split(/\s+/)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('')
        .slice(0, 2) || 'SF'
    : null;

  const rows = await query<{ id: string }>(
    `UPDATE sf_users
     SET name = COALESCE($1, name),
         email = COALESCE(LOWER($2), email),
         phone = CASE WHEN $3::boolean THEN $4 ELSE phone END,
         job_title = COALESCE($5, job_title),
         department = COALESCE($6, department),
         role = COALESCE($7, role),
         employment_status = COALESCE($8, employment_status),
         join_date = COALESCE($9::date, join_date),
         monthly_salary_pkr = COALESCE($10, monthly_salary_pkr),
         leave_balance_days = COALESCE($11, leave_balance_days),
         attendance_rate = COALESCE($12, attendance_rate),
         avatar_initials = COALESCE($13, avatar_initials),
         updated_at = NOW()
     WHERE id = $14
     RETURNING id`,
    [
      d.name ?? null,
      d.email ?? null,
      d.phone !== undefined,
      d.phone ? d.phone.trim() || null : null,
      d.jobTitle ?? null,
      d.department ?? null,
      d.role ?? null,
      d.employmentStatus ?? null,
      d.joinDate ?? null,
      d.monthlySalaryPkr ?? null,
      d.leaveBalanceDays ?? null,
      d.attendanceRate ?? null,
      initials,
      id,
    ]
  );

  if (!rows[0]) {
    return NextResponse.json({ error: 'Team member not found.' }, { status: 404 });
  }

  await writeAuditLog(auth.user.id, 'Team Member Updated', 'User', id, `Updated team member ${id}.`);
  return NextResponse.json({ ok: true });
}
