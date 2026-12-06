import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth } from '@/lib/auth/guards';

const schema = z.object({
  title: z.string().min(1),
  date: z.string(),
  time: z.string(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid meeting input.' }, { status: 400 });

  const d = parsed.data;
  const rows = await query<{ id: string }>(
    'INSERT INTO sf_calendar_meetings (title, date, time, notes) VALUES ($1,$2,$3,$4) RETURNING id',
    [d.title, d.date, d.time, d.notes ?? null]
  );
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
