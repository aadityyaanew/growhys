import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';

export async function PUT(request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'enquiries')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const { status, internal_notes } = await request.json();
    await query(
      'UPDATE enquiries SET status = ?, internal_notes = ? WHERE id = ?',
      [status, internal_notes ?? '', Number(id)]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'enquiries')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    await query('DELETE FROM enquiries WHERE id = ?', [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
