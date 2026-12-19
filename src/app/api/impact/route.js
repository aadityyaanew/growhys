import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { getImpactMetrics } from '@/lib/cms';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get('all') === '1';
  const metrics = await getImpactMetrics({ includeUnpublished: all });
  return NextResponse.json({ metrics });
}

export async function PUT(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'impact')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { metrics } = await request.json();
    for (const m of metrics || []) {
      const val = m.value_number === '' || m.value_number === null || m.value_number === undefined
        ? null
        : Number(m.value_number);
      await query(
        `UPDATE impact_metrics SET label = ?, value_number = ?, suffix = ?, description = ?, is_verified = ?, is_published = ? WHERE id = ?`,
        [
          m.label, Number.isFinite(val) ? val : null, m.suffix ?? '+',
          m.description || '', m.is_verified && val !== null ? 1 : 0,
          m.is_published ? 1 : 0, Number(m.id),
        ]
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
