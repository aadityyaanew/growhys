import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'attendance')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month'); // YYYY-MM
  const date = searchParams.get('date');   // YYYY-MM-DD
  const brand = searchParams.get('brand');

  try {
    const cond = ['1=1'];
    const params = [];
    if (date) { cond.push('a.attendance_date = ?'); params.push(date); }
    else if (month) {
      const monthStart = `${month}-01`;
      cond.push('a.attendance_date >= ? AND a.attendance_date < DATE_ADD(?, INTERVAL 1 MONTH)');
      params.push(monthStart, monthStart);
    }
    if (brand && brand !== 'all') { cond.push('e.assigned_brand = ?'); params.push(brand); }

    const rows = await query(
      `SELECT a.*, e.employee_code, e.full_name, e.assigned_brand, e.department, e.designation
       FROM portal_attendance a
       JOIN portal_employees e ON e.id = a.employee_id
       WHERE ${cond.join(' AND ')}
       ORDER BY a.attendance_date DESC, e.full_name ASC`,
      params
    );
    return NextResponse.json({ records: rows });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'attendance')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const entries = Array.isArray(body.entries) ? body.entries : [body];

    for (const r of entries) {
      let hours = 0;
      if (r.check_in && r.check_out) {
        const [ih, im] = String(r.check_in).split(':').map(Number);
        const [oh, om] = String(r.check_out).split(':').map(Number);
        const diff = (oh * 60 + om) - (ih * 60 + im);
        hours = diff > 0 ? Number((diff / 60).toFixed(2)) : 0;
      }
      await query(
        `INSERT INTO portal_attendance (employee_id, attendance_date, check_in, check_out, working_hours, status, remarks, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           check_in = VALUES(check_in), check_out = VALUES(check_out),
           working_hours = VALUES(working_hours), status = VALUES(status),
           remarks = VALUES(remarks), updated_by = VALUES(updated_by)`,
        [
          Number(r.employee_id), r.attendance_date, r.check_in || null, r.check_out || null,
          hours, r.status || 'Present', r.remarks || null, user.id,
        ]
      );
    }

    await logPortalAudit({
      user, action: 'UPSERT', module: 'attendance',
      details: `Marked/updated ${entries.length} attendance record(s)`,
    });
    return NextResponse.json({ success: true, count: entries.length });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
