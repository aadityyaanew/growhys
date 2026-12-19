import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { getVerticals } from '@/lib/cms';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get('all') === '1';
  const verticals = await getVerticals({ includeUnpublished: all });
  return NextResponse.json({ verticals });
}

export async function POST(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'verticals')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const slug = slugify(body.slug || body.title);
    const highlights = Array.isArray(body.highlights_json)
      ? body.highlights_json
      : String(body.highlights_text || '').split('\n').map((s) => s.trim()).filter(Boolean);

    const result = await query(
      `INSERT INTO business_verticals
        (slug, title, short_description, full_description, highlights_json, icon_name, accent_color, image_url, is_featured, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug, body.title, body.short_description || '', body.full_description || '',
        JSON.stringify(highlights), body.icon_name || 'Layers', body.accent_color || '#0052FF',
        body.image_url || '', body.is_featured ? 1 : 0, body.is_published !== false ? 1 : 0,
        Number(body.sort_order || 0),
      ]
    );
    return NextResponse.json({ id: result.insertId }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
