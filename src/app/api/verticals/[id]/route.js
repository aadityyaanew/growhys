import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';

export async function PUT(request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'verticals')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const highlights = Array.isArray(body.highlights_json)
      ? body.highlights_json
      : String(body.highlights_text || '').split('\n').map((s) => s.trim()).filter(Boolean);

    await query(
      `UPDATE business_verticals SET
        title = ?, short_description = ?, full_description = ?, highlights_json = ?,
        icon_name = ?, accent_color = ?, image_url = ?, is_featured = ?, is_published = ?, sort_order = ?
       WHERE id = ?`,
      [
        body.title, body.short_description || '', body.full_description || '',
        JSON.stringify(highlights), body.icon_name || 'Layers', body.accent_color || '#0052FF',
        body.image_url || '', body.is_featured ? 1 : 0, body.is_published ? 1 : 0,
        Number(body.sort_order || 0), Number(id),
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'verticals')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    await query('DELETE FROM business_verticals WHERE id = ?', [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
