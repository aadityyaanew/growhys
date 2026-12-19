import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { toCsv } from '@/lib/utils';

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'enquiries')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const rows = await query('SELECT * FROM enquiries ORDER BY created_at DESC');
    const csv = toCsv(rows, [
      { key: 'reference_number', label: 'Reference' },
      { key: 'category', label: 'Category' },
      { key: 'full_name', label: 'Full Name' },
      { key: 'organization', label: 'Organization' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'subject', label: 'Subject' },
      { key: 'message', label: 'Message' },
      { key: 'status', label: 'Status' },
      { key: 'internal_notes', label: 'Internal Notes' },
      { key: 'created_at', label: 'Created At' },
    ]);
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="growhys-enquiries.csv"',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
