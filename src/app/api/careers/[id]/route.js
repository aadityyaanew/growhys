import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { jobListingSchema } from '@/lib/validation';

export async function PUT(request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'careers')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = jobListingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
    }
    const d = parsed.data;
    await query(
      `UPDATE job_listings SET
        listing_type = ?, title = ?, department = ?, employment_type = ?, location = ?,
        work_mode = ?, experience_required = ?, stipend_or_ctc = ?, description = ?,
        responsibilities = ?, required_skills = ?, qualifications = ?, openings_count = ?,
        deadline = ?, status = ?
       WHERE id = ?`,
      [
        d.listing_type, d.title, d.department, d.employment_type, d.location,
        d.work_mode, d.experience_required || '', d.stipend_or_ctc || '', d.description,
        d.responsibilities || '', d.required_skills || '', d.qualifications || '',
        d.openings_count, d.deadline || null, d.status, Number(id),
      ]
    );
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'careers')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    await query('DELETE FROM job_listings WHERE id = ?', [Number(id)]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
