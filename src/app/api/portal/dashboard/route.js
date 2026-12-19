import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const brand = searchParams.get('brand') || 'all';
  const brandFilter = brand !== 'all' ? 'AND assigned_brand = ?' : '';
  const brandParams = brand !== 'all' ? [brand] : [];

  try {
    const canHr = hasPortalPermission(user, 'employees');
    const canFin = hasPortalPermission(user, 'invoices');
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthStart = `${currentMonth}-01`;
    const today = new Date().toISOString().slice(0, 10);

    const [
      empStats,
      brandBreakdown,
      deptBreakdown,
      attToday,
      invStats,
      payrollMonth,
      recentEmployees,
      recentDocs,
      recentInvoices,
      recentPayroll,
    ] = await Promise.all([
      canHr
        ? query(
            `SELECT
              COUNT(*) AS total,
              SUM(employment_status IN ('Active','On Probation')) AS active,
              SUM(employment_status IN ('Relieved','Terminated')) AS inactive,
              SUM(employment_status = 'On Notice Period') AS notice_period,
              SUM(date_of_joining >= ? AND date_of_joining < DATE_ADD(?, INTERVAL 1 MONTH)) AS new_joiners
             FROM portal_employees WHERE is_archived = 0 ${brandFilter}`,
            [monthStart, monthStart, ...brandParams]
          )
        : Promise.resolve([{}]),
      canHr
        ? query('SELECT assigned_brand AS brand, COUNT(*) AS count FROM portal_employees WHERE is_archived = 0 GROUP BY assigned_brand')
        : Promise.resolve([]),
      canHr
        ? query(`SELECT department, COUNT(*) AS count FROM portal_employees WHERE is_archived = 0 ${brandFilter} GROUP BY department ORDER BY count DESC LIMIT 8`, brandParams)
        : Promise.resolve([]),
      canHr
        ? query('SELECT status, COUNT(*) AS count FROM portal_attendance WHERE attendance_date = ? GROUP BY status', [today])
        : Promise.resolve([]),
      canFin
        ? query(
            `SELECT
              COUNT(*) AS total,
              SUM(source_type = 'generated') AS generated_count,
              SUM(source_type = 'uploaded') AS uploaded_count,
              SUM(payment_status = 'Pending') AS pending_count,
              SUM(payment_status = 'Paid') AS paid_count,
              SUM(payment_status IN ('Unpaid','Overdue')) AS unpaid_count,
              COALESCE(SUM(total_amount),0) AS total_value
             FROM portal_invoices WHERE 1=1 ${brandFilter}`,
            brandParams
          )
        : Promise.resolve([{}]),
      hasPortalPermission(user, 'payroll')
        ? query(`SELECT COALESCE(SUM(net_salary),0) AS total_payroll, COUNT(*) AS count FROM portal_payroll WHERE salary_month = ? ${brandFilter}`, [currentMonth, ...brandParams])
        : Promise.resolve([{}]),
      canHr
        ? query(`SELECT id, employee_code, full_name, assigned_brand, department, designation, date_of_joining FROM portal_employees WHERE is_archived = 0 ${brandFilter} ORDER BY created_at DESC LIMIT 5`, brandParams)
        : Promise.resolve([]),
      hasPortalPermission(user, 'documents')
        ? query('SELECT id, document_number, document_type, assigned_brand, issue_date FROM portal_hr_documents ORDER BY created_at DESC LIMIT 5')
        : Promise.resolve([]),
      canFin
        ? query(`SELECT id, invoice_number, source_type, issued_to_name, assigned_brand, total_amount, payment_status, invoice_date FROM portal_invoices WHERE 1=1 ${brandFilter} ORDER BY created_at DESC LIMIT 5`, brandParams)
        : Promise.resolve([]),
      hasPortalPermission(user, 'payroll')
        ? query('SELECT id, payslip_number, salary_month, assigned_brand, net_salary, approval_status FROM portal_payroll ORDER BY created_at DESC LIMIT 5')
        : Promise.resolve([]),
    ]);

    return NextResponse.json({
      hr: empStats[0] || {},
      brandBreakdown,
      deptBreakdown,
      attendanceToday: attToday,
      finance: invStats[0] || {},
      payrollMonth: payrollMonth[0] || {},
      recent: {
        employees: recentEmployees,
        documents: recentDocs,
        invoices: recentInvoices,
        payroll: recentPayroll,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
