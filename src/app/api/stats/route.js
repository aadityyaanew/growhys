import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hasPermission } from '@/lib/auth';

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [
      [enquiriesTotal],
      [applicationsTotal],
      [activeJobs],
      [activeInternships],
      [totalBrands],
      recentApplications,
      recentEnquiries,
    ] = await Promise.all([
      query('SELECT COUNT(*) AS count FROM enquiries'),
      query('SELECT COUNT(*) AS count FROM career_applications'),
      query("SELECT COUNT(*) AS count FROM job_listings WHERE listing_type = 'job' AND status = 'active'"),
      query("SELECT COUNT(*) AS count FROM job_listings WHERE listing_type = 'internship' AND status = 'active'"),
      query("SELECT COUNT(*) AS count FROM brands WHERE status != 'inactive'"),
      hasPermission(admin, 'applications')
        ? query('SELECT id, reference_number, full_name, role_applied, listing_type, status, created_at FROM career_applications ORDER BY created_at DESC LIMIT 6')
        : Promise.resolve([]),
      hasPermission(admin, 'enquiries')
        ? query('SELECT id, reference_number, full_name, category, email, status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 6')
        : Promise.resolve([]),
    ]);

    return NextResponse.json({
      totals: {
        enquiries: Number(enquiriesTotal?.count || 0),
        applications: Number(applicationsTotal?.count || 0),
        activeJobs: Number(activeJobs?.count || 0),
        activeInternships: Number(activeInternships?.count || 0),
        brands: Number(totalBrands?.count || 0),
      },
      recentApplications,
      recentEnquiries,
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message || 'Database error' }, { status: 500 });
  }
}
