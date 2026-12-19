import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { safeJsonParse } from '@/lib/utils';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const pageSlug = searchParams.get('page_slug');
  try {
    const rows = pageSlug
      ? await query('SELECT * FROM page_sections WHERE page_slug = ? ORDER BY sort_order ASC, id ASC', [pageSlug])
      : await query('SELECT * FROM page_sections ORDER BY page_slug ASC, sort_order ASC, id ASC');
    return NextResponse.json({
      sections: rows.map((r) => ({ ...r, extra_json: safeJsonParse(r.extra_json, {}) })),
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'content')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const {
      page_slug, section_key, title, subtitle, body: sectionBody,
      media_url, cta_label, cta_href, extra_json, is_published = 1, sort_order = 0,
    } = body;

    if (!page_slug || !section_key) {
      return NextResponse.json({ error: 'page_slug and section_key are required' }, { status: 400 });
    }

    await query(
      `INSERT INTO page_sections
        (page_slug, section_key, title, subtitle, body, media_url, cta_label, cta_href, extra_json, sort_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        title = VALUES(title), subtitle = VALUES(subtitle), body = VALUES(body),
        media_url = VALUES(media_url), cta_label = VALUES(cta_label), cta_href = VALUES(cta_href),
        extra_json = VALUES(extra_json), sort_order = VALUES(sort_order), is_published = VALUES(is_published)`,
      [
        page_slug, section_key, title ?? '', subtitle ?? '', sectionBody ?? '',
        media_url ?? '', cta_label ?? '', cta_href ?? '',
        JSON.stringify(extra_json || {}), Number(sort_order), is_published ? 1 : 0,
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
