import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { toCsv } from '@/lib/utils';

export async function GET(request) {
  const user = await getCurrentPortalUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'employees';

  try {
    if (type === 'employees') {
      if (!hasPortalPermission(user, 'employees')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      const rows = await query('SELECT employee_code, full_name, assigned_brand, department, designation, employment_type, date_of_joining, employment_status, work_mode, net_salary FROM portal_employees WHERE is_archived = 0 ORDER BY full_name');
      const csv = toCsv(rows, [
        { key: 'employee_code', label: 'Employee ID' }, { key: 'full_name', label: 'Name' },
        { key: 'assigned_brand', label: 'Brand' }, { key: 'department', label: 'Department' },
        { key: 'designation', label: 'Designation' }, { key: 'employment_type', label: 'Type' },
        { key: 'date_of_joining', label: 'Joining Date' }, { key: 'employment_status', label: 'Status' },
        { key: 'work_mode', label: 'Work Mode' }, { key: 'net_salary', label: 'Net Salary' },
      ]);
      return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="growhys-employees.csv"' } });
    }

    if (type === 'attendance') {
      if (!hasPortalPermission(user, 'attendance')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      const rows = await query(`SELECT a.attendance_date, e.employee_code, e.full_name, e.assigned_brand, e.department, a.check_in, a.check_out, a.working_hours, a.status, a.remarks FROM portal_attendance a JOIN portal_employees e ON e.id = a.employee_id ORDER BY a.attendance_date DESC`);
      const csv = toCsv(rows, [
        { key: 'attendance_date', label: 'Date' }, { key: 'employee_code', label: 'Emp ID' },
        { key: 'full_name', label: 'Name' }, { key: 'assigned_brand', label: 'Brand' },
        { key: 'department', label: 'Department' }, { key: 'check_in', label: 'Check In' },
        { key: 'check_out', label: 'Check Out' }, { key: 'working_hours', label: 'Hours' },
        { key: 'status', label: 'Status' }, { key: 'remarks', label: 'Remarks' },
      ]);
      return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="growhys-attendance.csv"' } });
    }

    if (type === 'payroll') {
      if (!hasPortalPermission(user, 'payroll')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      const rows = await query(`SELECT p.payslip_number, p.salary_month, e.employee_code, e.full_name, p.assigned_brand, p.payable_days, p.gross_earnings, p.total_deductions, p.net_salary, p.approval_status FROM portal_payroll p JOIN portal_employees e ON e.id = p.employee_id ORDER BY p.salary_month DESC`);
      const csv = toCsv(rows, [
        { key: 'payslip_number', label: 'Payslip #' }, { key: 'salary_month', label: 'Month' },
        { key: 'employee_code', label: 'Emp ID' }, { key: 'full_name', label: 'Name' },
        { key: 'assigned_brand', label: 'Brand' }, { key: 'payable_days', label: 'Payable Days' },
        { key: 'gross_earnings', label: 'Gross' }, { key: 'total_deductions', label: 'Deductions' },
        { key: 'net_salary', label: 'Net Salary' }, { key: 'approval_status', label: 'Status' },
      ]);
      return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="growhys-payroll.csv"' } });
    }

    if (type === 'invoices') {
      if (!hasPortalPermission(user, 'invoices')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      const rows = await query('SELECT invoice_number, source_type, invoice_date, issued_by_name, issued_to_name, assigned_brand, taxable_value, gst_amount, total_amount, payment_status FROM portal_invoices ORDER BY invoice_date DESC');
      const csv = toCsv(rows, [
        { key: 'invoice_number', label: 'Invoice #' }, { key: 'source_type', label: 'Source' },
        { key: 'invoice_date', label: 'Date' }, { key: 'issued_by_name', label: 'Issued By' },
        { key: 'issued_to_name', label: 'Issued To' }, { key: 'assigned_brand', label: 'Brand' },
        { key: 'taxable_value', label: 'Taxable' }, { key: 'gst_amount', label: 'GST' },
        { key: 'total_amount', label: 'Total' }, { key: 'payment_status', label: 'Status' },
      ]);
      return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="growhys-invoices.csv"' } });
    }

    return NextResponse.json({ error: 'Invalid report type' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
