import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { applicationSchema, validateResumeFile } from '@/lib/validation';
import { uploadFile } from '@/lib/r2';
import { notifyNewApplication } from '@/lib/email';
import { generateReferenceNumber } from '@/lib/utils';

export async function GET(request) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'applications')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const role = searchParams.get('role');
  const search = searchParams.get('q');

  try {
    const conditions = [];
    const params = [];
    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (role && role !== 'all') {
      conditions.push('role_applied = ?');
      params.push(role);
    }
    if (search) {
      conditions.push('(full_name LIKE ? OR email LIKE ? OR reference_number LIKE ? OR role_applied LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(`SELECT * FROM career_applications ${where} ORDER BY created_at DESC`, params);
    return NextResponse.json({ applications: rows });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const raw = {
      job_id: formData.get('job_id') || null,
      role_applied: String(formData.get('role_applied') || ''),
      listing_type: String(formData.get('listing_type') || 'job'),
      full_name: String(formData.get('full_name') || ''),
      email: String(formData.get('email') || ''),
      mobile: String(formData.get('mobile') || ''),
      city: String(formData.get('city') || ''),
      qualification: String(formData.get('qualification') || ''),
      college_university: String(formData.get('college_university') || ''),
      current_year_of_study: String(formData.get('current_year_of_study') || ''),
      relevant_experience: String(formData.get('relevant_experience') || ''),
      skills: String(formData.get('skills') || ''),
      linkedin_url: String(formData.get('linkedin_url') || ''),
      portfolio_url: String(formData.get('portfolio_url') || ''),
      cover_letter: String(formData.get('cover_letter') || ''),
      consent_accepted: formData.get('consent_accepted') === 'true' || formData.get('consent_accepted') === 'on',
      website_honeypot: String(formData.get('website_honeypot') || ''),
    };

    const parsed = applicationSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check all required fields.' },
        { status: 400 }
      );
    }

    const resumeFile = formData.get('resume');
    const fileCheck = validateResumeFile(resumeFile);
    if (!fileCheck.valid) {
      return NextResponse.json({ error: fileCheck.error }, { status: 400 });
    }

    const bytes = await resumeFile.arrayBuffer();
    const uploaded = await uploadFile({
      buffer: Buffer.from(bytes),
      originalName: resumeFile.name,
      mimeType: resumeFile.type,
      folder: 'resumes',
    });

    const data = parsed.data;
    const referenceNumber = generateReferenceNumber('GRW-APP');

    await query(
      `INSERT INTO career_applications
        (reference_number, job_id, role_applied, listing_type, full_name, email, mobile, city, qualification, college_university, current_year_of_study, relevant_experience, skills, linkedin_url, portfolio_url, resume_key, resume_filename, resume_storage, cover_letter, consent_accepted, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'New Application')`,
      [
        referenceNumber,
        data.job_id ? Number(data.job_id) : null,
        data.role_applied,
        data.listing_type,
        data.full_name,
        data.email,
        data.mobile,
        data.city,
        data.qualification,
        data.college_university || '',
        data.current_year_of_study || '',
        data.relevant_experience || '',
        data.skills || '',
        data.linkedin_url || '',
        data.portfolio_url || '',
        uploaded.key,
        resumeFile.name,
        uploaded.storage,
        data.cover_letter || '',
      ]
    );

    // Fire-and-forget notifications
    notifyNewApplication({
      reference_number: referenceNumber,
      role_applied: data.role_applied,
      listing_type: data.listing_type,
      full_name: data.full_name,
      email: data.email,
      mobile: data.mobile,
      city: data.city,
      qualification: data.qualification,
    }).catch(() => {});

    return NextResponse.json(
      {
        success: true,
        reference_number: referenceNumber,
        message: 'Your application has been submitted successfully.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[APPLICATION ERROR]', err?.message);
    return NextResponse.json({ error: 'Unable to submit application right now.' }, { status: 500 });
  }
}
