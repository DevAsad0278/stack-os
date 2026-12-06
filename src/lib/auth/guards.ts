import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { query } from '@/lib/db/pool';
import { hasCapability, type Capability } from '@/lib/permissions';
import { SESSION_COOKIE_NAME, verifySessionToken } from './session';
import type { Department, EmploymentStatus, Role } from '@/types/os';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: Department;
  jobTitle: string;
  employmentStatus: EmploymentStatus;
  avatarInitials: string;
  avatarUrl?: string;
  mustChangePassword: boolean;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: Department;
  job_title: string;
  employment_status: EmploymentStatus;
  avatar_initials: string;
  avatar_url: string | null;
  must_change_password: boolean;
  active: boolean;
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = verifySessionToken(token);
    if (!payload) return null;

    const rows = await query<UserRow>(
      `SELECT id, name, email, role, department, job_title, employment_status, avatar_initials, avatar_url, must_change_password, active
       FROM sf_users WHERE id = $1 LIMIT 1`,
      [payload.sub]
    );
    const user = rows[0];
    if (!user || !user.active) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      jobTitle: user.job_title,
      employmentStatus: user.employment_status,
      avatarInitials: user.avatar_initials,
      avatarUrl: user.avatar_url ?? undefined,
      mustChangePassword: user.must_change_password,
    };
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<
  { user: AuthenticatedUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }
  return { user };
}

export async function requireCapability(capability: Capability): Promise<
  { user: AuthenticatedUser; error?: never } | { user?: never; error: NextResponse }
> {
  const auth = await requireAuth();
  if (auth.error) return auth;
  if (!hasCapability(auth.user.role, capability)) {
    return {
      error: NextResponse.json({ error: 'Forbidden: insufficient permissions.' }, { status: 403 }),
    };
  }
  return { user: auth.user };
}

export async function writeAuditLog(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
) {
  await query(
    `INSERT INTO sf_activity_logs (actor_id, action, entity_type, entity_id, summary)
     VALUES ($1, $2, $3, $4, $5)`,
    [actorId, action, entityType, entityId, summary]
  );
}
