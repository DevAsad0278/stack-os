import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { query } from '@/lib/db/pool';
import { requireAuth, writeAuditLog } from '@/lib/auth/guards';
import { isValidCloudinaryUrl } from '@/lib/cloudinary';

const schema = z.object({
  fileName: z.string().min(1),
  fileType: z.string().min(1),
  sizeLabel: z.string().default('0 KB'),
  entityType: z.enum(['Client', 'Project', 'Invoice', 'Employee', 'Company']),
  entityLabel: z.string().min(1),
  visibility: z.enum(['All Team', 'Managers', 'Finance & CEO', 'CEO Only']).default('All Team'),
  fileUrl: z.string().url().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid document metadata.' }, { status: 400 });

  const d = parsed.data;
  if (d.fileUrl && !isValidCloudinaryUrl(d.fileUrl)) {
    return NextResponse.json({ error: 'Invalid Cloudinary file URL.' }, { status: 400 });
  }

  const rows = await query<{ id: string }>(
    `INSERT INTO sf_documents (file_name, file_type, size_label, uploaded_by, entity_type, entity_label, visibility, file_url)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [d.fileName, d.fileType, d.sizeLabel, auth.user.id, d.entityType, d.entityLabel, d.visibility, d.fileUrl ?? null]
  );

  await writeAuditLog(auth.user.id, 'Document Added', 'Document', rows[0].id, `Added ${d.fileName}.`);
  return NextResponse.json({ id: rows[0].id }, { status: 201 });
}
