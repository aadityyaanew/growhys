import { NextResponse } from 'next/server';
import { getCurrentPortalUser } from '@/lib/portal/auth';
import { uploadFile } from '@/lib/r2';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'portal-signatures').replace(/[^a-z0-9_-]/gi, '');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Only PNG, JPG, or WEBP signature images are allowed.' }, { status: 400 });
    }
    if (file.size > 3 * 1024 * 1024) {
      return NextResponse.json({ error: 'Signature image must be 3 MB or smaller.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadFile({
      buffer,
      originalName: file.name,
      mimeType: file.type,
      folder,
    });

    return NextResponse.json({ url: uploaded.url, key: uploaded.key, storage: uploaded.storage });
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Upload failed' }, { status: 500 });
  }
}
