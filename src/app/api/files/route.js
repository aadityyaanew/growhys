import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawKey = searchParams.get('key');
  if (!rawKey) return NextResponse.json({ error: 'Missing key' }, { status: 400 });

  // Prevent path traversal and disallow public serving of resumes via this endpoint
  if (rawKey.includes('..') || rawKey.startsWith('resumes/')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const normalized = path.normalize(rawKey).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.join(LOCAL_UPLOAD_DIR, normalized);
    const data = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    return new NextResponse(data, {
      headers: {
        'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
}
