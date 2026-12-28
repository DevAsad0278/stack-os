import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth } from '@/lib/auth/guards';

const createSchema = z.object({
  studentName: z.string().trim().min(2, 'Student name is required.').max(120),
  studentClass: z.string().trim().min(1, 'Class is required.').max(120),
  phoneNumber: z.string().trim().min(5, 'Valid phone number is required.').max(40),
  description: z.string().trim().max(2000).optional().default(''),
});

export interface StudentSubmissionRow {
  id: string;
  student_name: string;
  student_class: string;
  phone_number: string;
  description: string;
  status: 'New' | 'Reviewed' | 'Contacted';
  created_at: string;
}

async function ensureStudentSubmissionsTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS sf_student_submissions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      student_name TEXT NOT NULL,
      student_class TEXT NOT NULL,
      phone_number TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Reviewed', 'Contacted')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Please complete all required fields.' },
        { status: 400 }
      );
    }

    await ensureStudentSubmissionsTable();

    const d = parsed.data;
    const rows = await query<{ id: string }>(
      `INSERT INTO sf_student_submissions (student_name, student_class, phone_number, description)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [d.studentName, d.studentClass, d.phoneNumber, d.description]
    );

    // Notify active CEO users without blocking form submission if notification insert fails
    try {
      const ceos = await query<{ id: string }>(
        `SELECT id FROM sf_users WHERE role = 'CEO' AND active = TRUE`
      );
      for (const ceo of ceos) {
        await query(
          `INSERT INTO sf_notifications (recipient_id, type, title, message, href)
           VALUES ($1, 'HR', $2, $3, '/student-forms')`,
          [
            ceo.id,
            'New Student Form Submission',
            `${d.studentName} (${d.studentClass}) · ${d.phoneNumber}`,
          ]
        );
      }
    } catch (notifyErr) {
      console.error('[student-forms notify]', notifyErr);
    }

    return NextResponse.json({ ok: true, id: rows[0]?.id }, { status: 201 });
  } catch (err) {
    console.error('[student-forms POST]', err);
    return NextResponse.json(
      { error: 'We could not submit your form right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  if (auth.user.role !== 'CEO') {
    return NextResponse.json({ error: 'Forbidden: CEO access required.' }, { status: 403 });
  }

  await ensureStudentSubmissionsTable();

  const rows = await query<StudentSubmissionRow>(
    `SELECT id, student_name, student_class, phone_number, description, status, created_at
     FROM sf_student_submissions
     ORDER BY created_at DESC`
  );

  return NextResponse.json({
    submissions: rows.map((r) => ({
      id: r.id,
      studentName: r.student_name,
      studentClass: r.student_class,
      phoneNumber: r.phone_number,
      description: r.description,
      status: r.status,
      createdAt: r.created_at,
    })),
  });
}
