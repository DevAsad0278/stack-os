import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireCapability, writeAuditLog } from '@/lib/auth/guards';
import { hashPassword } from '@/lib/auth/session';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(10, 'Initial password must be at least 10 characters.'),
  jobTitle: z.string().min(2),
  department: z.enum(['Development', 'Design', 'Marketing', 'Management', 'Finance']),
  role: z.enum(['CEO', 'Project Manager', 'Team Member', 'Finance Manager']),
  employmentStatus: z.enum(['Active', 'On Leave', 'Inactive', 'Internship']).default('Active'),
  phone: z.string().optional(),
  monthlySalaryPkr: z.number().min(0).default(0),
});

export async function POST(req: NextRequest) {
  const auth = await requireCapability('team.manageHR');
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid member data.' }, { status: 400 });
  }

  const d = parsed.data;
  const initials = d.name
    .trim()
    .split(/\s+/)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2);

  const pwHash = await hashPassword(d.password);
  const rows = await query<{ id: string }>(
    `INSERT INTO sf_users (name, email, phone, password_hash, job_title, department, role, employment_status, avatar_initials, monthly_salary_pkr, must_change_password)
     VALUES ($1, LOWER($2), $3, $4, $5, $6, $7, $8, $9, $10, TRUE) RETURNING id`,
    [d.name, d.email, d.phone?.trim() || null, pwHash, d.jobTitle, d.department, d.role, d.employmentStatus, initials || 'SF', d.monthlySalaryPkr]
  );

  await writeAuditLog(auth.user.id, 'Team Member Added', 'User', rows[0].id, `Added ${d.name} (${d.role}).`);
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
