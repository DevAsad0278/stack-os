import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/auth/guards';
import { createCloudinaryUploadSignature } from '@/lib/cloudinary';

const schema = z.object({
  kind: z.enum(['avatar', 'document', 'receipt', 'client']).default('document'),
});

const FOLDERS: Record<string, string> = {
  avatar: 'stack-fellows-os/avatars',
  document: 'stack-fellows-os/documents',
  receipt: 'stack-fellows-os/receipts',
  client: 'stack-fellows-os/clients',
};

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid upload kind.' }, { status: 400 });
  }

  try {
    const signed = createCloudinaryUploadSignature(FOLDERS[parsed.data.kind]);
    return NextResponse.json(signed);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Cloudinary is not configured.' },
      { status: 500 }
    );
  }
}
