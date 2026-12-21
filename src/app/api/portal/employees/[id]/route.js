import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';

async function ensureUanColumn() {
  try {
    await query('ALTER TABLE portal_employees ADD COLUMN uan_number VARCHAR(30) NULL');
  } catch {
    // Column already exists
  }
}

export async function PUT(request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'employees')) {
    return NextResponse.json({ error: 'Forbidden — Only HR or Super Admin can modify employee records.' }, { status: 403 });
  }
  try {
    await ensureUanColumn();
    const { id } = await params;
    const b = await request.json();
    const [existing] = await query('SELECT assigned_brand, employee_code FROM portal_employees WHERE id = ?', [Number(id)]);
    if (!existing) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });

    // Record brand transfer history if brand changed
    if (b.assigned_brand && existing.assigned_brand !== b.assigned_brand) {
      await query(
        `INSERT INTO portal_brand_transfers (employee_id, from_brand, to_brand, effective_date, reason, transferred_by)
         VALUES (?, ?, ?, CURDATE(), ?, ?)`,
        [Number(id), existing.assigned_brand, b.assigned_brand, b.transfer_reason || 'Internal transfer', user.id]
      );
    }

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

    await query(
      `UPDATE portal_employees SET
        full_name=?, parent_name=?, official_email=?, personal_email=?, mobile=?,
        assigned_brand=?, office_location=?, department=?, job_position=?, designation=?,
        employment_type=?, reporting_manager=?, date_of_joining=?, probation_period=?,
        employment_status=?, work_mode=?, resignation_date=?, last_working_date=?,
        monthly_gross=?, basic_salary=?, hra=?, special_allowance=?, other_allowances=?,
        incentives=?, pf_deduction=?, esi_deduction=?, professional_tax=?, tds_deduction=?,
        other_deductions=?, net_salary=?, payment_mode=?, bank_account_no=?, bank_ifsc=?, pan_number=?, uan_number=?
       WHERE id=?`,
      [
        b.full_name, b.parent_name || null, b.official_email || null, b.personal_email || null, b.mobile,
        b.assigned_brand, b.office_location, b.department, b.job_position || b.designation, b.designation,
        b.employment_type, b.reporting_manager || null, b.date_of_joining, b.probation_period || '3 Months',
        b.employment_status, b.work_mode, b.resignation_date || null, b.last_working_date || null,
        gross, basic, hra, special, otherAll, incentives, pf, esi, pt, tds, otherDed, net,
        b.payment_mode || 'Bank Transfer', b.bank_account_no || null, b.bank_ifsc || null, b.pan_number || null,
        pf > 0 || b.uan_number ? (String(b.uan_number || '').trim() || null) : null,
        Number(id),
      ]
    );

    await logPortalAudit({
      user, action: 'UPDATE', module: 'employees',
      entityType: 'employee', entityId: existing.employee_code,
      details: `Updated employee ${b.full_name} (${b.assigned_brand}, ${b.employment_status})`,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json({ error: 'Only Super Admin can archive/remove employees.' }, { status: 403 });
  }
  const { id } = await params;
  await query('UPDATE portal_employees SET is_archived = 1 WHERE id = ?', [Number(id)]);
  await logPortalAudit({ user, action: 'ARCHIVE', module: 'employees', entityType: 'employee', entityId: id, details: 'Archived employee record' });
  return NextResponse.json({ success: true });
}
