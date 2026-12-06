import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import {
  checkLoginRateLimit,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth/session';
import { writeAuditLog } from '@/lib/auth/guards';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

interface LoginUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  department: string;
  job_title: string;
  avatar_initials: string;
  must_change_password: boolean;
  active: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (!checkLoginRateLimit(`${ip}:${email}`)) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please wait and try again.' },
        { status: 429 }
      );
    }

    const rows = await query<LoginUserRow>(
      `SELECT id, name, email, password_hash, role, department, job_title, avatar_initials, must_change_password, active
       FROM sf_users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [email]
    );

    const user = rows[0];
    if (!user || !user.active) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    await setSessionCookie(user.id);
    await writeAuditLog(user.id, 'User Signed In', 'Auth', user.id, `${user.email} signed in.`);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        jobTitle: user.job_title,
        avatarInitials: user.avatar_initials,
        mustChangePassword: user.must_change_password,
      },
    });
  } catch (err) {
    console.error('Login error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { error: 'Authentication service unavailable. Verify database and AUTH_SECRET configuration.' },
      { status: 500 }
    );
  }
}
