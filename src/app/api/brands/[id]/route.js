import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';

export async function PUT(request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'brands')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const features = Array.isArray(body.features_json)
      ? body.features_json
      : String(body.features_text || '').split('\n').map((s) => s.trim()).filter(Boolean);

    await query(
      `UPDATE brands SET
        name = ?, tagline = ?, category = ?, short_description = ?, full_description = ?,
        features_json = ?, logo_url = ?, banner_url = ?, accent_color = ?, secondary_color = ?,
        website_url = ?, cta_label = ?, status = ?, sort_order = ?
       WHERE id = ?`,
      [
        body.name, body.tagline || '', body.category || '',
        body.short_description || '', body.full_description || '',
        JSON.stringify(features), body.logo_url || '', body.banner_url || '',
        body.accent_color || '#0052FF', body.secondary_color || '#7C3AED',
        body.website_url || '', body.cta_label || 'Explore Brand',
        body.status || 'active', Number(body.sort_order || 0), Number(id),
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'brands')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    await query('DELETE FROM brands WHERE id = ?', [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
