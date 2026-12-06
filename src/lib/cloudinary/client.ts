export async function uploadToCloudinary(
  file: File,
  kind: 'avatar' | 'document' | 'receipt' | 'client' = 'document'
): Promise<{ secureUrl: string; bytes: number; format: string; originalFilename: string }> {
  const signRes = await fetch('/api/uploads/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind }),
  });

  if (!signRes.ok) {
    const err = (await signRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to get upload signature.');
  }

  const { cloudName, apiKey, timestamp, folder, signature } = (await signRes.json()) as {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    signature: string;
  };

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: 'POST',
    body: form,
  });

  if (!uploadRes.ok) {
    throw new Error('Cloudinary upload failed.');
  }

  const data = (await uploadRes.json()) as {
    secure_url: string;
    bytes: number;
    format?: string;
    original_filename?: string;
  };

  return {
    secureUrl: data.secure_url,
    bytes: data.bytes,
    format: (data.format || file.name.split('.').pop() || 'FILE').toUpperCase(),
    originalFilename: data.original_filename || file.name,
  };
}
