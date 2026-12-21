import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user || (!hasPortalPermission(user, 'employees') && !hasPortalPermission(user, 'payroll'))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const brand = searchParams.get('brand');
  const dept = searchParams.get('department');
  const status = searchParams.get('status');
  const q = searchParams.get('q');

  try {
    const cond = ['is_archived = 0'];
    const params = [];
    if (brand && brand !== 'all') { cond.push('assigned_brand = ?'); params.push(brand); }
    if (dept && dept !== 'all') { cond.push('department = ?'); params.push(dept); }
    if (status && status !== 'all') { cond.push('employment_status = ?'); params.push(status); }
    if (q) {
      cond.push('(full_name LIKE ? OR employee_code LIKE ? OR official_email LIKE ? OR designation LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    const rows = await query(`SELECT * FROM portal_employees WHERE ${cond.join(' AND ')} ORDER BY created_at DESC`, params);
    return NextResponse.json({ employees: rows });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

async function ensureUanColumn() {
  try {
    await query('ALTER TABLE portal_employees ADD COLUMN uan_number VARCHAR(30) NULL');
  } catch {
    // Column already exists
  }
}

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'employees')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    await ensureUanColumn();
    const b = await request.json();
    // Auto-generate Employee ID: GRW-EMP-001
    const [cntRow] = await query('SELECT COALESCE(MAX(id), 0) AS max_id FROM portal_employees');
    const nextNum = Number(cntRow?.max_id || 0) + 1;
    const empCode = `GRW-EMP-${String(nextNum).padStart(3, '0')}`;

    const basic = Number(b.basic_salary || 0);
    const hra = Number(b.hra || 0);
    const special = Number(b.special_allowance || 0);
    const otherAll = Number(b.other_allowances || 0);
    const incentives = Number(b.incentives || 0);
    const gross = basic + hra + special + otherAll + incentives;
    const pf = Number(b.pf_deduction || 0);
    const esi = Number(b.esi_deduction || 0);
    const pt = Number(b.professional_tax || 0);
    const tds = Number(b.tds_deduction || 0);
    const otherDed = Number(b.other_deductions || 0);
    const net = Math.max(0, gross - (pf + esi + pt + tds + otherDed));

    const res = await query(
      `INSERT INTO portal_employees (
        employee_code, full_name, parent_name, date_of_birth, gender,
        personal_email, official_email, mobile, emergency_contact,
        current_address, permanent_address, company_name, assigned_brand,
        office_location, department, job_position, designation, employment_type,
        reporting_manager, date_of_joining, probation_period, employment_status,
        work_mode, monthly_gross, basic_salary, hra, special_allowance,
        other_allowances, incentives, pf_deduction, esi_deduction,
        professional_tax, tds_deduction, other_deductions, net_salary,
        payment_mode, bank_account_no, bank_ifsc, pan_number, uan_number, effective_salary_date, created_by
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        empCode, b.full_name, b.parent_name || null, b.date_of_birth || null, b.gender || null,
        b.personal_email || null, b.official_email || null, b.mobile, b.emergency_contact || null,
        b.current_address || null, b.permanent_address || null,
        'Growhys Innovations Private Limited',
        b.assigned_brand || 'Growhys Innovations',
        b.office_location || 'Noida, Sector 75, Uttar Pradesh',
        b.department, b.job_position || b.designation, b.designation,
        b.employment_type || 'Full Time', b.reporting_manager || null,
        b.date_of_joining, b.probation_period || '3 Months',
        b.employment_status || 'Active', b.work_mode || 'Office',
        gross, basic, hra, special, otherAll, incentives,
        pf, esi, pt, tds, otherDed, net,
        b.payment_mode || 'Bank Transfer', b.bank_account_no || null,
        b.bank_ifsc || null, b.pan_number || null,
        pf > 0 || b.uan_number ? (String(b.uan_number || '').trim() || null) : null,
        b.effective_salary_date || b.date_of_joining,
        user.id,
      ]
    );

    await logPortalAudit({
      user, action: 'CREATE', module: 'employees',
      entityType: 'employee', entityId: empCode,
      details: `Added employee ${b.full_name} under brand ${b.assigned_brand}`,
    });

    return NextResponse.json({ id: res.insertId, employee_code: empCode }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
