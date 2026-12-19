import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { APPLICATION_STATUSES } from '@/lib/constants';

export async function PUT(request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'applications')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const { status, internal_remarks } = await request.json();
    if (status && !APPLICATION_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }
    await query(
      'UPDATE career_applications SET status = ?, internal_remarks = ? WHERE id = ?',
      [status, internal_remarks ?? '', Number(id)]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'applications')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    await query('DELETE FROM career_applications WHERE id = ?', [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
