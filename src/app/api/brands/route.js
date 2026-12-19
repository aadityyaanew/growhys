import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { getBrands } from '@/lib/cms';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get('all') === '1';
  const brands = await getBrands({ includeInactive: all });
  return NextResponse.json({ brands });
}

export async function POST(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'brands')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const slug = slugify(body.slug || body.name);
    const features = Array.isArray(body.features_json)
      ? body.features_json
      : String(body.features_text || '').split('\n').map((s) => s.trim()).filter(Boolean);

    const result = await query(
      `INSERT INTO brands
        (slug, name, tagline, category, short_description, full_description, features_json, logo_url, banner_url, accent_color, secondary_color, website_url, cta_label, status, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug, body.name, body.tagline || '', body.category || '',
        body.short_description || '', body.full_description || '',
        JSON.stringify(features), body.logo_url || '', body.banner_url || '',
        body.accent_color || '#0052FF', body.secondary_color || '#7C3AED',
        body.website_url || '', body.cta_label || 'Explore Brand',
        body.status || 'active', Number(body.sort_order || 0),
      ]
    );
    return NextResponse.json({ id: result.insertId, slug }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
