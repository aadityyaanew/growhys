import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { getLeadership } from '@/lib/cms';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get('all') === '1';
  const leaders = await getLeadership({ includeUnpublished: all });
  return NextResponse.json({ leaders });
}

export async function POST(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'leadership')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const res = await query(
      `INSERT INTO leadership (full_name, designation, photo_url, short_bio, philosophy, linkedin_url, email, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.full_name, body.designation, body.photo_url || '',
        body.short_bio || '', body.philosophy || '', body.linkedin_url || '',
        body.email || '', body.is_published !== false ? 1 : 0, Number(body.sort_order || 0),
      ]
    );
    return NextResponse.json({ id: res.insertId }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'leadership')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await request.json();
    await query(
      `UPDATE leadership SET full_name = ?, designation = ?, photo_url = ?, short_bio = ?, philosophy = ?, linkedin_url = ?, email = ?, is_published = ?, sort_order = ? WHERE id = ?`,
      [
        body.full_name, body.designation, body.photo_url || '',
        body.short_bio || '', body.philosophy || '', body.linkedin_url || '',
        body.email || '', body.is_published ? 1 : 0, Number(body.sort_order || 0), Number(body.id),
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'leadership')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    await query('DELETE FROM leadership WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
