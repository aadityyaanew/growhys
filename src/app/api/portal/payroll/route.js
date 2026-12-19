import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';
import { generateReferenceNumber } from '@/lib/utils';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'payroll')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month');
  const brand = searchParams.get('brand');

  try {
    const cond = ['1=1'];
    const params = [];
    if (month) { cond.push('p.salary_month = ?'); params.push(month); }
    if (brand && brand !== 'all') { cond.push('p.assigned_brand = ?'); params.push(brand); }

    const rows = await query(
      `SELECT p.*, e.employee_code, e.full_name, e.designation, e.department
       FROM portal_payroll p
       JOIN portal_employees e ON e.id = p.employee_id
       WHERE ${cond.join(' AND ')}
       ORDER BY p.salary_month DESC, e.full_name ASC`,
      params
    );
    return NextResponse.json({ records: rows });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'payroll')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const b = await request.json();
    const [emp] = await query('SELECT * FROM portal_employees WHERE id = ?', [Number(b.employee_id)]);
    if (!emp) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });

    const month = b.salary_month || new Date().toISOString().slice(0, 7);
    const workingDays = Number(b.working_days || 30);

    // Pull attendance counts for the month if available
    const monthStart = `${month}-01`;
    const [attRow] = await query(
      `SELECT
        SUM(status IN ('Present','Work From Home','On Duty','Weekly Off','Holiday')) AS present_cnt,
        SUM(status = 'Half Day') AS half_cnt,
        SUM(status = 'Paid Leave') AS paid_leave_cnt,
        SUM(status = 'Unpaid Leave' OR status = 'Absent') AS unpaid_cnt
       FROM portal_attendance
       WHERE employee_id = ? AND attendance_date >= ? AND attendance_date < DATE_ADD(?, INTERVAL 1 MONTH)`,
      [emp.id, monthStart, monthStart]
    );
    const hasAttendance = Number(attRow?.present_cnt || 0) + Number(attRow?.paid_leave_cnt || 0) + Number(attRow?.unpaid_cnt || 0) + Number(attRow?.half_cnt || 0) > 0;

    const presentDays = b.present_days !== undefined ? Number(b.present_days) : (hasAttendance ? Number(attRow.present_cnt || 0) + Number(attRow.half_cnt || 0) * 0.5 : workingDays);
    const paidLeaves = b.paid_leaves !== undefined ? Number(b.paid_leaves) : Number(attRow?.paid_leave_cnt || 0);
    const unpaidLeaves = b.unpaid_leaves !== undefined ? Number(b.unpaid_leaves) : Number(attRow?.unpaid_cnt || 0);
    const payableDays = Math.max(0, Math.min(workingDays, presentDays + paidLeaves));

    const basic = Number(b.basic_salary ?? emp.basic_salary ?? 0);
    const hra = Number(b.hra ?? emp.hra ?? 0);
    const special = Number(b.special_allowance ?? emp.special_allowance ?? 0);
    const otherAll = Number(b.other_allowances ?? emp.other_allowances ?? 0);
    const incentives = Number(b.incentives ?? emp.incentives ?? 0);
    const bonus = Number(b.bonus ?? 0);
    const otherEarn = Number(b.other_earnings ?? 0);
    const gross = basic + hra + special + otherAll + incentives + bonus + otherEarn;

    const perDay = workingDays > 0 ? gross / workingDays : 0;
    const unpaidDed = b.unpaid_leave_deduction !== undefined ? Number(b.unpaid_leave_deduction) : Number((unpaidLeaves * perDay).toFixed(2));
    const pf = Number(b.pf_deduction ?? emp.pf_deduction ?? 0);
    const esi = Number(b.esi_deduction ?? emp.esi_deduction ?? 0);
    const pt = Number(b.professional_tax ?? emp.professional_tax ?? 0);
    const tds = Number(b.tds_deduction ?? emp.tds_deduction ?? 0);
    const otherDed = Number(b.other_deductions ?? emp.other_deductions ?? 0);
    const totalDed = pf + esi + pt + tds + unpaidDed + otherDed;
    const net = Math.max(0, Number((gross - totalDed).toFixed(2)));

    const payslipNum = generateReferenceNumber('GRW-PAY');

    await query(
      `INSERT INTO portal_payroll (
        payslip_number, employee_id, salary_month, assigned_brand,
        working_days, present_days, paid_leaves, unpaid_leaves, payable_days,
        basic_salary, hra, special_allowance, other_allowances, incentives, bonus, other_earnings,
        pf_deduction, esi_deduction, professional_tax, tds_deduction, unpaid_leave_deduction, other_deductions,
        gross_earnings, total_deductions, net_salary, adjustment_remarks, approval_status, created_by
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'Draft',?)
      ON DUPLICATE KEY UPDATE
        working_days=VALUES(working_days), present_days=VALUES(present_days),
        paid_leaves=VALUES(paid_leaves), unpaid_leaves=VALUES(unpaid_leaves),
        payable_days=VALUES(payable_days), basic_salary=VALUES(basic_salary), hra=VALUES(hra),
        special_allowance=VALUES(special_allowance), other_allowances=VALUES(other_allowances),
        incentives=VALUES(incentives), bonus=VALUES(bonus), other_earnings=VALUES(other_earnings),
        pf_deduction=VALUES(pf_deduction), esi_deduction=VALUES(esi_deduction),
        professional_tax=VALUES(professional_tax), tds_deduction=VALUES(tds_deduction),
        unpaid_leave_deduction=VALUES(unpaid_leave_deduction), other_deductions=VALUES(other_deductions),
        gross_earnings=VALUES(gross_earnings), total_deductions=VALUES(total_deductions),
        net_salary=VALUES(net_salary), adjustment_remarks=VALUES(adjustment_remarks),
        revision_number = revision_number + 1`,
      [
        payslipNum, emp.id, month, emp.assigned_brand,
        workingDays, presentDays, paidLeaves, unpaidLeaves, payableDays,
        basic, hra, special, otherAll, incentives, bonus, otherEarn,
        pf, esi, pt, tds, unpaidDed, otherDed,
        gross, totalDed, net, b.adjustment_remarks || '', user.id,
      ]
    );

    await logPortalAudit({
      user, action: 'UPSERT', module: 'payroll',
      entityType: 'payslip', entityId: `${emp.employee_code}/${month}`,
      details: `Prepared payroll for ${emp.full_name} (${month}) — Net INR ${net}`,
    });
    return NextResponse.json({ success: true, payslip_number: payslipNum }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
