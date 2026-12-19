import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { jobListingSchema } from '@/lib/validation';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const includeAll = searchParams.get('all') === '1';

  try {
    const params = [];
    const conditions = [];
    if (!includeAll) {
      conditions.push("status = 'active'");
    }
    if (type === 'job' || type === 'internship') {
      conditions.push('listing_type = ?');
      params.push(type);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(`SELECT * FROM job_listings ${where} ORDER BY created_at DESC`, params);
    return NextResponse.json({ jobs: rows });
  } catch (err) {
    return NextResponse.json({ jobs: [], error: err?.message }, { status: 200 });
  }
}

export async function POST(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'careers')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const parsed = jobListingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Validation failed' }, { status: 400 });
    }
    const data = parsed.data;
    const slug = `${slugify(data.title)}-${Date.now().toString(36)}`;
    const result = await query(
      `INSERT INTO job_listings
        (slug, listing_type, title, department, employment_type, location, work_mode, experience_required, stipend_or_ctc, description, responsibilities, required_skills, qualifications, openings_count, deadline, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug, data.listing_type, data.title, data.department, data.employment_type,
        data.location, data.work_mode, data.experience_required || '', data.stipend_or_ctc || '',
        data.description, data.responsibilities || '', data.required_skills || '',
        data.qualifications || '', data.openings_count, data.deadline || null,
        data.status, admin.id,
      ]
    );
    return NextResponse.json({ id: result.insertId, slug }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
