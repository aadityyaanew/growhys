import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';
import { getResumeDownload } from '@/lib/r2';

export async function GET(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || !hasPermission(admin, 'applications')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const rows = await query(
      'SELECT resume_key, resume_filename, resume_storage FROM career_applications WHERE id = ? LIMIT 1',
      [Number(id)]
    );
    const app = rows[0];
    if (!app || !app.resume_key) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
    }
    const result = await getResumeDownload(app.resume_key, app.resume_storage || 'local');
    if (result.type === 'redirect') {
      return NextResponse.redirect(result.url);
    }
    return new NextResponse(result.buffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${app.resume_filename || 'resume.pdf'}"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Unable to download resume' }, { status: 500 });
  }
}
