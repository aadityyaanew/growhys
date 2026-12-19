import { NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { uploadFile } from '@/lib/r2';
import { query } from '@/lib/db';

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];

export async function POST(request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'cms').replace(/[^a-z0-9_-]/gi, '');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Only PNG, JPG, WEBP, or SVG images are allowed.' }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadFile({
      buffer,
      originalName: file.name,
      mimeType: file.type,
      folder,
    });

    try {
      await query(
        `INSERT INTO media_assets (file_key, file_url, original_name, mime_type, file_size, storage_provider, uploaded_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uploaded.key, uploaded.url, file.name, file.type, file.size, uploaded.storage, admin.id]
      );
    } catch {
      // Non-fatal if media_assets table isn't initialized yet
    }

    return NextResponse.json({ url: uploaded.url, key: uploaded.key, storage: uploaded.storage });
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Upload failed' }, { status: 500 });
  }
}
